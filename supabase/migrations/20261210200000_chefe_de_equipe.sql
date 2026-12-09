-- Chefe de equipe (decisão do dono, 2026-12-10): o gerente que não corre ganha fichas pelo
-- desempenho da equipe. 2 por carro que a loja vende; no encerramento do GP, +20 por vendedor
-- que bateu a meta de carros, +100 se a loja cobriu a meta de todos e +100 se o GP quebrou um
-- recorde da loja (carros ou acessórios de um vendedor no mês). Igual a lib/team.ts.

alter table public.fichas_movimentos drop constraint fichas_movimentos_motivo_check;
alter table public.fichas_movimentos add constraint fichas_movimentos_motivo_check
  check (motivo in ('pacote', 'repetida', 'ajuste', 'equipe'));

-- Meta de carros do mês: a regra que valia (a última salva até aquele mês), ou 12.
create function private.meta_carros(p_loja uuid, p_mes date) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case when jsonb_typeof(r.settings -> 'volume' -> 'goal') = 'number'
                 and (r.settings -> 'volume' ->> 'goal')::numeric >= 1
                then floor((r.settings -> 'volume' ->> 'goal')::numeric)::int end
    from public.regras r
    where r.loja_id = p_loja and r.vale_desde <= p_mes
    order by r.vale_desde desc limit 1
  ), 12)
$$;

-- Bônus do chefe de equipe num GP.
create function private.bonus_equipe(p_loja uuid, p_mes date) returns int
language plpgsql stable security definer set search_path = '' as $$
declare
  meta int := private.meta_carros(p_loja, p_mes);
  pilotos int;
  na_meta int;
  carros int;
  melhor_carros bigint;
  melhor_acessorios numeric;
  antes_carros bigint;
  antes_acessorios numeric;
begin
  select count(*) into pilotos from public.perfis p
  where p.loja_id = p_loja and p.ativo and (p.papel = 'vendedor' or p.corre);

  with mes as (
    select v.vendedor_id, count(*) filter (where v.e_veiculo) as c, sum(v.acessorios) as a
    from public.vendas v
    where v.loja_id = p_loja and v.data >= p_mes and v.data < (p_mes + interval '1 month')::date
    group by v.vendedor_id
  )
  select
    count(*) filter (where mes.c >= meta and exists (
      select 1 from public.perfis p where p.id = mes.vendedor_id and p.ativo and (p.papel = 'vendedor' or p.corre))),
    coalesce(sum(mes.c), 0), coalesce(max(mes.c), 0), coalesce(max(mes.a), 0)
  into na_meta, carros, melhor_carros, melhor_acessorios
  from mes;

  -- O recorde que valia antes deste GP: o melhor mês de um vendedor nos GPs já encerrados.
  select coalesce(max(t.c), -1), coalesce(max(t.a), -1) into antes_carros, antes_acessorios
  from (
    select count(*) filter (where v.e_veiculo) as c, sum(v.acessorios) as a
    from public.vendas v
    join public.gps g on g.loja_id = v.loja_id and g.mes = date_trunc('month', v.data)::date
    where v.loja_id = p_loja and g.mes < p_mes
    group by v.vendedor_id, g.mes
  ) t;

  return na_meta * 20
    + case when pilotos > 0 and carros >= pilotos * meta then 100 else 0 end
    + case when (melhor_carros > 0 and melhor_carros > antes_carros)
             or (melhor_acessorios > 0 and melhor_acessorios > antes_acessorios) then 100 else 0 end;
end $$;

-- Saldo: o chefe de equipe (gerente que não corre) ganha 2 por carro da loja, mais os movimentos
-- (bônus da equipe, pacotes, repetidas). Os pilotos seguem como antes.
create or replace function private.saldo(p_vendedor uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.perfis p where p.id = p_vendedor and p.papel = 'gerente' and not p.corre) then (
      coalesce((select 2 * count(*) from public.vendas v
                where v.e_veiculo and v.loja_id = (select p.loja_id from public.perfis p where p.id = p_vendedor)), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
    else (
      coalesce((select sum(10 + case when acessorios > 0 then 5 else 0 end + case when financiado then 5 else 0 end)
                from public.vendas where vendedor_id = p_vendedor and e_veiculo), 0)
      + coalesce((select sum(m.fichas) from public.missoes m
                  where m.vendedor_id = p_vendedor
                    and private.progresso_missao(p_vendedor, m.semana, m.tipo) >= m.alvo), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
  end
$$;

-- Paga o bônus da equipe aos gerentes que não correm (uma vez por GP).
create function private.pagar_bonus_equipe(p_loja uuid, p_mes date) returns void
language plpgsql security definer set search_path = '' as $$
declare
  bonus int := private.bonus_equipe(p_loja, p_mes);
  ref_mes text := to_char(p_mes, 'YYYY-MM');
begin
  if bonus <= 0 then
    return;
  end if;
  insert into public.fichas_movimentos (vendedor_id, delta, motivo, ref)
  select p.id, bonus, 'equipe', ref_mes
  from public.perfis p
  where p.loja_id = p_loja and p.ativo and p.papel = 'gerente' and not p.corre
    and not exists (select 1 from public.fichas_movimentos f
                    where f.vendedor_id = p.id and f.motivo = 'equipe' and f.ref = ref_mes);
end $$;

create or replace function public.encerrar_gp(p_mes date, p_podio uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  loja uuid := private.minha_loja();
  i int;
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente encerra o GP.' using errcode = 'P0001';
  end if;
  if p_mes <> date_trunc('month', p_mes)::date or p_mes >= date_trunc('month', private.hoje())::date then
    raise exception 'Esse GP ainda não terminou.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.gps g where g.loja_id = loja and g.mes = p_mes) then
    return;
  end if;
  -- O bônus olha os GPs encerrados antes deste (o recorde que valia): calcula antes de encerrar.
  perform private.pagar_bonus_equipe(loja, p_mes);
  insert into public.gps (loja_id, mes, encerrado_por) values (loja, p_mes, private.meu_perfil());
  for i in 1 .. least(coalesce(array_length(p_podio, 1), 0), 3) loop
    if exists (select 1 from public.perfis p where p.id = p_podio[i] and p.loja_id = loja and (p.papel = 'vendedor' or p.corre)) then
      insert into public.presentes (vendedor_id, tipo, raridade, ref, posicao)
      values (p_podio[i], 'podio', case when i = 1 then 'epica' else 'rara' end, to_char(p_mes, 'YYYY-MM'), i)
      on conflict do nothing;
    end if;
  end loop;
end $$;

-- GPs que já estavam encerrados: paga o bônus de cada um, do mais antigo ao mais novo, olhando
-- só os GPs antes dele (como teria sido no encerramento).
do $$
declare
  g record;
begin
  for g in select loja_id, mes from public.gps order by mes loop
    perform private.pagar_bonus_equipe(g.loja_id, g.mes);
  end loop;
end $$;

revoke execute on function private.meta_carros(uuid, date), private.bonus_equipe(uuid, date),
  private.pagar_bonus_equipe(uuid, date) from public, anon, authenticated;
