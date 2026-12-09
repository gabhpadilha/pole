-- Fichas das vendas só quando o GP é encerrado (decisão do dono em 2026-12-10): uma venda lançada
-- errada pode ser corrigida antes, sem o vendedor ter gastado fichas que não eram dele. Vale também
-- para as 2 fichas por carro do chefe de equipe. As missões da semana seguem entrando na hora.
create or replace function private.saldo(p_vendedor uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.perfis p where p.id = p_vendedor and p.papel = 'gerente' and not p.corre) then (
      coalesce((select 2 * count(*) from public.vendas v
                where v.e_veiculo and v.loja_id = (select p.loja_id from public.perfis p where p.id = p_vendedor)
                  and exists (select 1 from public.gps g
                              where g.loja_id = v.loja_id and g.mes = date_trunc('month', v.data)::date)), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
    else (
      coalesce((select sum((r.e #>> '{sales,car}')::int
                           + case when v.acessorios > 0 then (r.e #>> '{sales,withAccessory}')::int else 0 end
                           + case when v.financiado then (r.e #>> '{sales,financed}')::int else 0 end)
                from public.vendas v
                cross join lateral (select private.economia(v.loja_id, date_trunc('month', v.data)::date) as e) r
                where v.vendedor_id = p_vendedor and v.e_veiculo
                  and exists (select 1 from public.gps g
                              where g.loja_id = v.loja_id and g.mes = date_trunc('month', v.data)::date)), 0)
      + coalesce((select sum(m.fichas) from public.missoes m
                  where m.vendedor_id = p_vendedor
                    and private.progresso_missao(p_vendedor, m.semana, m.tipo) >= m.alvo), 0)
      + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
    )::int
  end
$$;
