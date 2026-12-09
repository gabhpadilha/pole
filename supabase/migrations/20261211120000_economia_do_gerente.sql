-- Economia nas mãos do gerente (decisão do dono, 2026-12-09): o gerente define em Regras as fichas
-- de cada venda (carro, + acessório, + F&I; de 0 a 50) e os prêmios do GP por faixa da classificação
-- (1º; 2º e 3º; do 4º até a metade; da metade para baixo), com um mínimo de carros vendidos para
-- ganhar. A regra vale do mês em que foi salva em diante: as vendas de GPs passados ficam como
-- estavam. As fichas do chefe de equipe continuam fixas. Igual a lib/economy.ts.

create table public.regras_economia (
  loja_id uuid not null references public.lojas on delete cascade,
  vale_desde date not null check (extract(day from vale_desde) = 1),
  settings jsonb not null,
  salvo_em timestamptz not null default now(),
  salvo_por uuid references public.perfis on delete set null,
  primary key (loja_id, vale_desde)
);

alter table public.regras_economia enable row level security;

create policy "regras_economia: ver a minha loja" on public.regras_economia for select to authenticated
  using (loja_id = (select private.minha_loja()));

-- A regra que valia num mês (a última salva até ele), ou a padrão.
create function private.economia(p_loja uuid, p_mes date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select r.settings from public.regras_economia r
     where r.loja_id = p_loja and r.vale_desde <= p_mes
     order by r.vale_desde desc limit 1),
    '{"sales": {"car": 10, "withAccessory": 5, "financed": 5},
      "prizes": {"first": "lendaria", "podium": "epica", "upper": "rara", "lower": "comum", "minCars": 1}}'::jsonb
  )
$$;

-- Número inteiro de 0 a p_max, ou null.
create function private.inteiro(p_valor jsonb, p_max int) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p_valor) = 'number'
               and (p_valor #>> '{}')::numeric = floor((p_valor #>> '{}')::numeric)
               and (p_valor #>> '{}')::numeric between 0 and p_max
              then (p_valor #>> '{}')::int end
$$;

-- Gerente: guarda as fichas das vendas e os prêmios do GP, do mês atual em diante.
create function public.salvar_economia(p_settings jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  limpo jsonb;
  premios text[] := array['comum', 'rara', 'epica', 'lendaria', 'nenhum'];
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente muda as regras.' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_settings) <> 'object' or length(p_settings::text) > 2000 then
    raise exception 'Confira os valores.' using errcode = 'P0001';
  end if;
  limpo := jsonb_build_object(
    'sales', jsonb_build_object(
      'car', private.inteiro(p_settings #> '{sales,car}', 50),
      'withAccessory', private.inteiro(p_settings #> '{sales,withAccessory}', 50),
      'financed', private.inteiro(p_settings #> '{sales,financed}', 50)),
    'prizes', jsonb_build_object(
      'first', p_settings #>> '{prizes,first}',
      'podium', p_settings #>> '{prizes,podium}',
      'upper', p_settings #>> '{prizes,upper}',
      'lower', p_settings #>> '{prizes,lower}',
      'minCars', private.inteiro(p_settings #> '{prizes,minCars}', 20)));
  if exists (select 1 from jsonb_each(limpo -> 'sales') e where e.value = 'null'::jsonb)
     or limpo #> '{prizes,minCars}' = 'null'::jsonb
     or not (array[limpo #>> '{prizes,first}', limpo #>> '{prizes,podium}',
                   limpo #>> '{prizes,upper}', limpo #>> '{prizes,lower}'] <@ premios)
     or (limpo -> 'prizes') @? '$.* ? (@ == null)'
  then
    raise exception 'Confira os valores: fichas de 0 a 50 e mínimo de 0 a 20 carros.' using errcode = 'P0001';
  end if;
  insert into public.regras_economia (loja_id, vale_desde, settings, salvo_por)
  values (private.minha_loja(), date_trunc('month', private.hoje())::date, limpo, private.meu_perfil())
  on conflict (loja_id, vale_desde) do update set settings = excluded.settings, salvo_em = now(), salvo_por = excluded.salvo_por;
end $$;

-- Saldo: cada venda rende as fichas da regra do mês dela. O chefe de equipe segue como antes.
create or replace function private.saldo(p_vendedor uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.perfis p where p.id = p_vendedor and p.papel = 'gerente' and not p.corre) then (
      coalesce((select 2 * count(*) from public.vendas v
                where v.e_veiculo and v.loja_id = (select p.loja_id from public.perfis p where p.id = p_vendedor)), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
    else (
      coalesce((select sum((r.e #>> '{sales,car}')::int
                           + case when v.acessorios > 0 then (r.e #>> '{sales,withAccessory}')::int else 0 end
                           + case when v.financiado then (r.e #>> '{sales,financed}')::int else 0 end)
                from public.vendas v
                cross join lateral (select private.economia(v.loja_id, date_trunc('month', v.data)::date) as e) r
                where v.vendedor_id = p_vendedor and v.e_veiculo), 0)
      + coalesce((select sum(m.fichas) from public.missoes m
                  where m.vendedor_id = p_vendedor
                    and private.progresso_missao(p_vendedor, m.semana, m.tipo) >= m.alvo), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
  end
$$;

-- Encerra o GP e entrega os prêmios pela faixa de cada posição. p_podio agora é a classificação
-- inteira, do P1 ao último (o nome ficou para não mudar a assinatura).
create or replace function public.encerrar_gp(p_mes date, p_podio uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  loja uuid := private.minha_loja();
  premios jsonb := private.economia(private.minha_loja(), p_mes) -> 'prizes';
  total int := least(coalesce(array_length(p_podio, 1), 0), 200);
  metade int := ceil(least(coalesce(array_length(p_podio, 1), 0), 200) / 2.0);
  minimo int := (premios ->> 'minCars')::int;
  faixa text;
  carros int;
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
  for i in 1 .. total loop
    if not exists (select 1 from public.perfis p
                   where p.id = p_podio[i] and p.loja_id = loja and (p.papel = 'vendedor' or p.corre)) then
      continue;
    end if;
    select count(*) into carros from public.vendas v
    where v.vendedor_id = p_podio[i] and v.e_veiculo
      and v.data >= p_mes and v.data < (p_mes + interval '1 month')::date;
    if carros < minimo then
      continue;
    end if;
    faixa := case when i = 1 then premios ->> 'first'
                  when i <= 3 then premios ->> 'podium'
                  when i <= metade then premios ->> 'upper'
                  else premios ->> 'lower' end;
    if faixa is null or faixa = 'nenhum' then
      continue;
    end if;
    insert into public.presentes (vendedor_id, tipo, raridade, ref, posicao)
    values (p_podio[i], 'podio', faixa, to_char(p_mes, 'YYYY-MM'), i)
    on conflict do nothing;
  end loop;
end $$;

revoke execute on function private.economia(uuid, date), private.inteiro(jsonb, int) from public, anon, authenticated;
revoke execute on function public.salvar_economia(jsonb) from public, anon;
grant execute on function public.salvar_economia(jsonb) to authenticated;
