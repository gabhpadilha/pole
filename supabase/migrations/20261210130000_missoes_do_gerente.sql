-- Missões da semana nas mãos do gerente (pedido do dono em 2026-12-09).
-- O gerente liga ou desliga as missões da loja e escolhe os desafios, a meta da semana
-- (igual para a equipe toda) e as fichas de cada um. Sem configurar, ficam desligadas.
-- Mudança com a semana já começada vale na próxima segunda; as missões já criadas ficam.

create table public.config_missoes (
  loja_id uuid primary key references public.lojas on delete cascade,
  ligadas boolean not null default false,
  -- [{ "kind": "cars", "target": 4, "fichas": 20 }, ...]
  itens jsonb not null default '[]'::jsonb check (jsonb_typeof(itens) = 'array'),
  salvo_em timestamptz not null default now(),
  salvo_por uuid references public.perfis on delete set null
);

alter table public.config_missoes enable row level security;

create policy "config_missoes: ver a minha loja" on public.config_missoes for select to authenticated
  using (loja_id = private.minha_loja());

-- Cada missão guarda as fichas que paga: a regra pode mudar depois, a missão da semana não.
alter table public.missoes add column fichas int not null default 20 check (fichas between 1 and 200);

-- Gerente: salva as missões da loja.
create function public.salvar_missoes(p_ligadas boolean, p_itens jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  tipos text[] := '{}';
  limpos jsonb := '[]'::jsonb;
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente muda as missões.' using errcode = 'P0001';
  end if;
  if p_ligadas is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) > 4 then
    raise exception 'Missões inválidas.' using errcode = 'P0001';
  end if;
  for item in select * from jsonb_array_elements(p_itens) loop
    if jsonb_typeof(item) <> 'object'
      or not (item->>'kind' = any (array['cars', 'withAccessory', 'financed', 'accessories']))
      or item->>'kind' = any (tipos)
      or jsonb_typeof(item->'target') <> 'number' or jsonb_typeof(item->'fichas') <> 'number'
      or (item->>'target')::numeric <> floor((item->>'target')::numeric)
      or (item->>'fichas')::numeric <> floor((item->>'fichas')::numeric)
      or (item->>'target')::numeric not between 1 and 1000000
      or (item->>'fichas')::numeric not between 1 and 200 then
      raise exception 'Confira a meta e as fichas de cada missão.' using errcode = 'P0001';
    end if;
    tipos := tipos || (item->>'kind');
    limpos := limpos || jsonb_build_object(
      'kind', item->>'kind', 'target', (item->>'target')::int, 'fichas', (item->>'fichas')::int);
  end loop;
  if p_ligadas and jsonb_array_length(limpos) = 0 then
    raise exception 'Escolha pelo menos uma missão para ligar.' using errcode = 'P0001';
  end if;
  insert into public.config_missoes (loja_id, ligadas, itens, salvo_por)
  values (private.minha_loja(), p_ligadas, limpos, private.meu_perfil())
  on conflict (loja_id) do update
    set ligadas = excluded.ligadas, itens = excluded.itens, salvo_em = now(), salvo_por = excluded.salvo_por;
end $$;

-- As missões da semana do piloto: só com as missões ligadas. Criadas na primeira vez que ele abre
-- o app na semana, com as metas e as fichas que o gerente definiu.
drop function public.minhas_missoes();
create function public.minhas_missoes()
returns table (tipo text, alvo int, progresso int, semana date, fichas int)
language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := private.meu_perfil();
  loja uuid := private.minha_loja();
  seg date := date_trunc('week', private.hoje())::date;
  cfg public.config_missoes%rowtype;
begin
  if eu is null or not (select p.papel = 'vendedor' or p.corre from public.perfis p where p.id = eu) then
    return;
  end if;
  select * into cfg from public.config_missoes c where c.loja_id = loja;
  if not found or not cfg.ligadas then
    return;
  end if;
  if not exists (select 1 from public.missoes m where m.vendedor_id = eu and m.semana = seg) then
    insert into public.missoes (vendedor_id, semana, tipo, alvo, fichas)
    select eu, seg, i->>'kind', (i->>'target')::int, (i->>'fichas')::int
    from jsonb_array_elements(cfg.itens) as i
    on conflict do nothing;
  end if;
  return query
    select m.tipo, m.alvo, least(m.alvo, floor(private.progresso_missao(eu, m.semana, m.tipo)))::int, m.semana, m.fichas
    from public.missoes m where m.vendedor_id = eu and m.semana = seg
    order by array_position(array['cars', 'withAccessory', 'financed', 'accessories'], m.tipo);
end $$;

-- Saldo: cada missão cumprida paga as fichas dela (antes, 20 fixas).
create or replace function private.saldo(p_vendedor uuid) returns int
language sql stable security definer set search_path = '' as $$
  select (
    coalesce((select sum(10 + case when acessorios > 0 then 5 else 0 end + case when financiado then 5 else 0 end)
              from public.vendas where vendedor_id = p_vendedor and e_veiculo), 0)
    + coalesce((select sum(m.fichas) from public.missoes m
                where m.vendedor_id = p_vendedor
                  and private.progresso_missao(p_vendedor, m.semana, m.tipo) >= m.alvo), 0)
    + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
  )::int
$$;

revoke execute on function public.minhas_missoes(), public.salvar_missoes(boolean, jsonb) from public, anon;
grant execute on function public.minhas_missoes(), public.salvar_missoes(boolean, jsonb) to authenticated;
