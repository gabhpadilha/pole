-- O gerente também pode correr (ter carro, vendas, Box e Garagem), sem deixar de ser gerente.
alter table public.perfis add column corre boolean not null default false;

create or replace function private.conferir_venda() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  hoje date := private.hoje();
  v_mes date := date_trunc('month', new.data)::date;
begin
  if not exists (select 1 from public.perfis p where p.id = new.vendedor_id and p.loja_id = new.loja_id and (p.papel = 'vendedor' or p.corre)) then
    raise exception 'vendedor de outra loja' using errcode = 'P0001';
  end if;
  if new.data > hoje then
    raise exception 'A data não pode ser depois de hoje.' using errcode = 'P0001';
  end if;
  if v_mes < (date_trunc('month', hoje) - interval '1 month')::date
     or exists (select 1 from public.gps g where g.loja_id = new.loja_id and g.mes = v_mes) then
    raise exception 'Esse GP já foi encerrado: venda com essa data não entra mais.' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' then
    if exists (select 1 from public.gps g where g.loja_id = old.loja_id and g.mes = date_trunc('month', old.data)::date) then
      raise exception 'Esse GP já foi encerrado: a venda não muda mais.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

create or replace function public.minhas_missoes()
returns table (tipo text, alvo int, progresso int, semana date)
language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := private.meu_perfil();
  loja uuid := private.minha_loja();
  hoje date := private.hoje();
  seg date := date_trunc('week', hoje)::date;
  mes_atual date := date_trunc('month', hoje)::date;
  n_meses int;
begin
  if eu is null or not (select p.papel = 'vendedor' or p.corre from public.perfis p where p.id = eu) then
    return;
  end if;
  if not exists (select 1 from public.missoes m where m.vendedor_id = eu and m.semana = seg) then
    select count(distinct date_trunc('month', v.data)) into n_meses
      from public.vendas v where v.loja_id = loja and v.data < mes_atual;
    insert into public.missoes (vendedor_id, semana, tipo, alvo)
    select eu, seg, k.tipo,
      case when k.tipo = 'accessories'
        then greatest(500, round(coalesce(t.total, 0) / greatest(n_meses, 1) / 4 / 500) * 500)
        else greatest(1, round(coalesce(t.total, 0) / greatest(n_meses, 1) / 4)) end
    from (select x.tipo from unnest(array['cars', 'withAccessory', 'financed', 'accessories']) as x(tipo)
          order by md5(eu::text || seg::text || x.tipo) limit 3) k
    left join lateral (
      select private.valor_missao(k.tipo,
        count(*) filter (where v.e_veiculo),
        count(*) filter (where v.e_veiculo and v.acessorios > 0),
        count(*) filter (where v.e_veiculo and v.financiado),
        sum(v.acessorios)) as total
      from public.vendas v where v.vendedor_id = eu and v.data < mes_atual
    ) t on true
    on conflict do nothing;
  end if;
  return query
    select m.tipo, m.alvo, least(m.alvo, floor(private.progresso_missao(eu, m.semana, m.tipo)))::int, m.semana
    from public.missoes m where m.vendedor_id = eu and m.semana = seg
    order by md5(eu::text || seg::text || m.tipo);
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
  insert into public.gps (loja_id, mes, encerrado_por) values (loja, p_mes, private.meu_perfil());
  for i in 1 .. least(coalesce(array_length(p_podio, 1), 0), 3) loop
    if exists (select 1 from public.perfis p where p.id = p_podio[i] and p.loja_id = loja and (p.papel = 'vendedor' or p.corre)) then
      insert into public.presentes (vendedor_id, tipo, raridade, ref, posicao)
      values (p_podio[i], 'podio', case when i = 1 then 'epica' else 'rara' end, to_char(p_mes, 'YYYY-MM'), i)
      on conflict do nothing;
    end if;
  end loop;
end $$;
