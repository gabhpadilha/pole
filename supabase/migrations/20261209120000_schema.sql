-- Pole: tabelas, regras de acesso (RLS) e funções.
-- Plano em docs/plano-banco.md. Ninguém escreve direto nas tabelas da economia:
-- só as funções abaixo, que conferem quem está logado (auth.uid()).

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------- Tabelas ----------

create table public.lojas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) between 1 and 60),
  criada_em timestamptz not null default now()
);

create table public.perfis (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas on delete cascade,
  user_id uuid unique references auth.users on delete set null,
  usuario text not null unique check (usuario ~ '^[a-z0-9][a-z0-9._-]{1,29}$'),
  nome text not null check (length(trim(nome)) between 1 and 60),
  numero int check (numero between 0 and 999),
  papel text not null default 'vendedor' check (papel in ('gerente', 'vendedor')),
  ativo boolean not null default true,
  foto_path text,
  carro_escolhido text,
  par_equipado text,
  carros_vistos text[] not null default '{}',
  criado_em timestamptz not null default now(),
  unique (loja_id, numero)
);
create index perfis_loja on public.perfis (loja_id);

create table public.vendas (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas on delete cascade,
  vendedor_id uuid not null references public.perfis on delete cascade,
  data date not null,
  e_veiculo boolean not null default true,
  modelo text check (modelo is null or length(modelo) <= 80),
  tipo text check (tipo in ('0km', 'seminovo')),
  estoque_desde date,
  acessorios numeric(12, 2) not null default 0 check (acessorios >= 0 and acessorios < 10000000),
  financiado boolean not null default false,
  retorno numeric(12, 2) not null default 0 check (retorno >= 0 and retorno < 10000000),
  troca jsonb,
  origem text not null default 'manual' check (origem in ('manual', 'planilha')),
  criado_por uuid references public.perfis on delete set null,
  criado_em timestamptz not null default now()
);
create index vendas_loja_data on public.vendas (loja_id, data);
create index vendas_vendedor_data on public.vendas (vendedor_id, data);

-- GP encerrado pelo gerente: a linha só existe depois do encerramento.
create table public.gps (
  loja_id uuid not null references public.lojas on delete cascade,
  mes date not null check (extract(day from mes) = 1),
  encerrado_em timestamptz not null default now(),
  encerrado_por uuid references public.perfis on delete set null,
  primary key (loja_id, mes)
);

-- Regras da nota, com histórico: cada GP usa a regra que valia no mês dele.
create table public.regras (
  loja_id uuid not null references public.lojas on delete cascade,
  vale_desde date not null check (extract(day from vale_desde) = 1),
  settings jsonb not null,
  salvo_em timestamptz not null default now(),
  salvo_por uuid references public.perfis on delete set null,
  primary key (loja_id, vale_desde)
);

-- Carros (com a carta) que podem sair nos pacotes. Igual a lib/event-cars.ts.
create table public.catalogo_cartas (
  id text primary key,
  raridade text not null check (raridade in ('comum', 'rara', 'epica', 'lendaria')),
  ativo boolean not null default true
);

create table public.colecao (
  vendedor_id uuid not null references public.perfis on delete cascade,
  carta_id text not null references public.catalogo_cartas,
  quantidade int not null default 1 check (quantidade > 0),
  primeira_em timestamptz not null default now(),
  primary key (vendedor_id, carta_id)
);

-- Fichas que não saem das vendas nem das missões: gasto em pacote e repetida.
create table public.fichas_movimentos (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references public.perfis on delete cascade,
  delta int not null,
  motivo text not null check (motivo in ('pacote', 'repetida', 'ajuste')),
  ref text,
  criado_em timestamptz not null default now()
);
create index fichas_vendedor on public.fichas_movimentos (vendedor_id);

create table public.missoes (
  vendedor_id uuid not null references public.perfis on delete cascade,
  semana date not null,
  tipo text not null check (tipo in ('cars', 'withAccessory', 'financed', 'accessories')),
  alvo int not null check (alvo > 0),
  primary key (vendedor_id, semana, tipo)
);

create table public.presentes (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references public.perfis on delete cascade,
  tipo text not null check (tipo in ('boas-vindas', 'podio')),
  raridade text not null check (raridade in ('comum', 'rara', 'epica', 'lendaria')),
  ref text not null default '',
  posicao int,
  criado_em timestamptz not null default now(),
  aberto_em timestamptz,
  unique (vendedor_id, tipo, ref)
);

-- ---------- Quem é você ----------

create function private.hoje() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Sao_Paulo')::date
$$;

create function private.meu_perfil() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.perfis where user_id = auth.uid() and ativo
$$;

create function private.minha_loja() returns uuid
language sql stable security definer set search_path = '' as $$
  select loja_id from public.perfis where user_id = auth.uid() and ativo
$$;

create function private.sou_gerente() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select papel = 'gerente' from public.perfis where user_id = auth.uid() and ativo), false)
$$;

grant execute on function private.hoje(), private.meu_perfil(), private.minha_loja(), private.sou_gerente() to authenticated;

-- ---------- RLS ----------

alter table public.lojas enable row level security;
alter table public.perfis enable row level security;
alter table public.vendas enable row level security;
alter table public.gps enable row level security;
alter table public.regras enable row level security;
alter table public.catalogo_cartas enable row level security;
alter table public.colecao enable row level security;
alter table public.fichas_movimentos enable row level security;
alter table public.missoes enable row level security;
alter table public.presentes enable row level security;

create policy "loja: ver a minha" on public.lojas for select to authenticated
  using (id = (select private.minha_loja()));

create policy "perfis: ver a minha loja" on public.perfis for select to authenticated
  using (loja_id = (select private.minha_loja()));

create policy "vendas: gerente vê tudo, vendedor as suas" on public.vendas for select to authenticated
  using (loja_id = (select private.minha_loja())
         and ((select private.sou_gerente()) or vendedor_id = (select private.meu_perfil())));
create policy "vendas: gerente lança" on public.vendas for insert to authenticated
  with check (loja_id = (select private.minha_loja()) and (select private.sou_gerente()));
create policy "vendas: gerente corrige" on public.vendas for update to authenticated
  using (loja_id = (select private.minha_loja()) and (select private.sou_gerente()))
  with check (loja_id = (select private.minha_loja()) and (select private.sou_gerente()));
create policy "vendas: gerente apaga" on public.vendas for delete to authenticated
  using (loja_id = (select private.minha_loja()) and (select private.sou_gerente()));

create policy "gps: ver a minha loja" on public.gps for select to authenticated
  using (loja_id = (select private.minha_loja()));

create policy "regras: ver a minha loja" on public.regras for select to authenticated
  using (loja_id = (select private.minha_loja()));

create policy "catálogo: todos veem" on public.catalogo_cartas for select to authenticated using (true);

create policy "coleção: a minha" on public.colecao for select to authenticated
  using (vendedor_id = (select private.meu_perfil()));
create policy "fichas: as minhas" on public.fichas_movimentos for select to authenticated
  using (vendedor_id = (select private.meu_perfil()));
create policy "missões: as minhas" on public.missoes for select to authenticated
  using (vendedor_id = (select private.meu_perfil()));
create policy "presentes: os meus" on public.presentes for select to authenticated
  using (vendedor_id = (select private.meu_perfil()));

-- ---------- Venda só entra em GP aberto ----------

create function private.conferir_venda() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  hoje date := private.hoje();
  v_mes date := date_trunc('month', new.data)::date;
begin
  if not exists (select 1 from public.perfis p where p.id = new.vendedor_id and p.loja_id = new.loja_id and p.papel = 'vendedor') then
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

create trigger vendas_conferir before insert or update on public.vendas
  for each row execute function private.conferir_venda();

create function private.conferir_venda_apagada() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.gps g where g.loja_id = old.loja_id and g.mes = date_trunc('month', old.data)::date) then
    raise exception 'Esse GP já foi encerrado: a venda não sai mais.' using errcode = 'P0001';
  end if;
  return old;
end $$;

create trigger vendas_conferir_apagada before delete on public.vendas
  for each row execute function private.conferir_venda_apagada();

-- ---------- Leitura: totais da loja por vendedor e dia ----------

create function public.vendas_por_dia()
returns table (vendedor_id uuid, dia date, carros int, acessorios numeric, com_acessorio int, financiados int, retorno numeric)
language sql stable security definer set search_path = '' as $$
  select v.vendedor_id, v.data,
         count(*) filter (where v.e_veiculo)::int,
         sum(v.acessorios),
         count(*) filter (where v.e_veiculo and v.acessorios > 0)::int,
         count(*) filter (where v.e_veiculo and v.financiado)::int,
         sum(v.retorno)
  from public.vendas v
  where v.loja_id = private.minha_loja()
  group by v.vendedor_id, v.data
$$;

-- Quantos carros cada piloto da loja tem na coleção (o perfil dos colegas mostra).
create function public.colecao_da_loja()
returns table (vendedor_id uuid, carros int)
language sql stable security definer set search_path = '' as $$
  select c.vendedor_id, count(*)::int
  from public.colecao c join public.perfis p on p.id = c.vendedor_id
  where p.loja_id = private.minha_loja()
  group by c.vendedor_id
$$;

-- ---------- Economia ----------

create function private.preco(p_raridade text) returns int
language sql immutable set search_path = '' as $$
  select case p_raridade when 'comum' then 60 when 'rara' then 150 when 'epica' then 400 when 'lendaria' then 800 end
$$;

create function private.valor_missao(p_tipo text, p_carros bigint, p_com_acessorio bigint, p_financiados bigint, p_acessorios numeric)
returns numeric language sql immutable set search_path = '' as $$
  select case p_tipo
    when 'cars' then p_carros
    when 'withAccessory' then p_com_acessorio
    when 'financed' then p_financiados
    else coalesce(p_acessorios, 0) end
$$;

-- Progresso de uma missão: as vendas do vendedor naquela semana (segunda a domingo).
create function private.progresso_missao(p_vendedor uuid, p_semana date, p_tipo text) returns numeric
language sql stable security definer set search_path = '' as $$
  select private.valor_missao(p_tipo,
    count(*) filter (where e_veiculo),
    count(*) filter (where e_veiculo and acessorios > 0),
    count(*) filter (where e_veiculo and financiado),
    sum(acessorios))
  from public.vendas
  where vendedor_id = p_vendedor and data between p_semana and p_semana + 6
$$;

-- Saldo: vendas (carro 10, com acessório +5, financiado +5) + 20 por missão cumprida + movimentos.
create function private.saldo(p_vendedor uuid) returns int
language sql stable security definer set search_path = '' as $$
  select (
    coalesce((select sum(10 + case when acessorios > 0 then 5 else 0 end + case when financiado then 5 else 0 end)
              from public.vendas where vendedor_id = p_vendedor and e_veiculo), 0)
    + coalesce((select 20 * count(*) from public.missoes m
                where m.vendedor_id = p_vendedor
                  and private.progresso_missao(p_vendedor, m.semana, m.tipo) >= m.alvo), 0)
    + coalesce((select sum(delta) from public.fichas_movimentos where vendedor_id = p_vendedor), 0)
  )::int
$$;

create function public.meu_saldo() returns int
language sql stable security definer set search_path = '' as $$
  select private.saldo(private.meu_perfil())
$$;

-- As 3 missões da semana: criadas na primeira vez que o piloto abre o app na semana.
-- Alvo: 1/4 da média mensal dele nos GPs passados (mínimo 1; acessórios em passos de R$ 500).
create function public.minhas_missoes()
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
  if eu is null or (select p.papel from public.perfis p where p.id = eu) <> 'vendedor' then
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

-- Sorteia e entrega um carro da raridade. Trava o perfil para dois toques não gastarem duas vezes.
create function private.entregar_carro(p_vendedor uuid, p_raridade text, p_pago boolean)
returns table (carta_id text, repetida boolean, devolvido int)
language plpgsql security definer set search_path = '' as $$
declare
  escolhida text;
  e_repetida boolean := false;
  volta int := 0;
begin
  select c.id into escolhida from public.catalogo_cartas c
  where c.raridade = p_raridade and c.ativo
    and not exists (select 1 from public.colecao k where k.vendedor_id = p_vendedor and k.carta_id = c.id)
  order by random() limit 1;

  if escolhida is null then
    if p_pago then
      raise exception 'Você já tem todos os carros desse pacote.' using errcode = 'P0001';
    end if;
    select c.id into escolhida from public.catalogo_cartas c
    where c.raridade = p_raridade and c.ativo order by random() limit 1;
    if escolhida is null then
      raise exception 'Ainda não tem carro dessa raridade.' using errcode = 'P0001';
    end if;
    e_repetida := true;
    volta := private.preco(p_raridade) / 2;
  end if;

  insert into public.colecao (vendedor_id, carta_id) values (p_vendedor, escolhida)
  on conflict on constraint colecao_pkey do update set quantidade = public.colecao.quantidade + 1;
  if volta > 0 then
    insert into public.fichas_movimentos (vendedor_id, delta, motivo, ref) values (p_vendedor, volta, 'repetida', escolhida);
  end if;
  return query select escolhida, e_repetida, volta;
end $$;

create function public.abrir_pacote(p_raridade text)
returns table (carta_id text, repetida boolean, devolvido int)
language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := private.meu_perfil();
  custo int := private.preco(p_raridade);
begin
  if eu is null or custo is null then
    raise exception 'Pacote inválido.' using errcode = 'P0001';
  end if;
  perform 1 from public.perfis p where p.id = eu for update;
  if private.saldo(eu) < custo then
    raise exception 'Fichas insuficientes.' using errcode = 'P0001';
  end if;
  insert into public.fichas_movimentos (vendedor_id, delta, motivo, ref) values (eu, -custo, 'pacote', p_raridade);
  return query select * from private.entregar_carro(eu, p_raridade, true);
end $$;

create function public.abrir_presente(p_presente uuid)
returns table (carta_id text, repetida boolean, devolvido int)
language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := private.meu_perfil();
  rar text;
begin
  perform 1 from public.perfis p where p.id = eu for update;
  select g.raridade into rar from public.presentes g
  where g.id = p_presente and g.vendedor_id = eu and g.aberto_em is null;
  if rar is null then
    raise exception 'Esse presente já foi aberto.' using errcode = 'P0001';
  end if;
  update public.presentes set aberto_em = now() where id = p_presente;
  return query select * from private.entregar_carro(eu, rar, false);
end $$;

-- Carro e carta na carta do piloto (null = padrão). Só um que ele tem.
create function public.equipar(p_carta text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := private.meu_perfil();
begin
  if p_carta is not null and not exists (select 1 from public.colecao where vendedor_id = eu and carta_id = p_carta) then
    raise exception 'Esse carro não é seu.' using errcode = 'P0001';
  end if;
  update public.perfis set par_equipado = p_carta where id = eu;
end $$;

create function public.marcar_carros_vistos(p_ids text[]) returns void
language sql security definer set search_path = '' as $$
  update public.perfis
  set carros_vistos = (select array(select distinct unnest(carros_vistos || coalesce(p_ids, '{}')) limit 200))
  where id = private.meu_perfil()
$$;

create function public.escolher_carro(p_carro text) returns void
language sql security definer set search_path = '' as $$
  update public.perfis set carro_escolhido = left(p_carro, 40) where id = private.meu_perfil()
$$;

-- A foto fica em fotos/<loja>/<perfil>.<ext>; aqui só se grava o caminho do próprio piloto.
create function public.definir_foto(p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := private.meu_perfil();
begin
  if p_path is not null and p_path !~ ('^' || private.minha_loja()::text || '/' || eu::text || '-[a-z0-9]{1,16}\.(webp|png|jpg)$') then
    raise exception 'Caminho de foto inválido.' using errcode = 'P0001';
  end if;
  update public.perfis set foto_path = p_path where id = eu;
end $$;

-- ---------- Contas (sem e-mail: usuário e senha que o gerente cria) ----------

create function private.email_de(p_usuario text) returns text
language sql immutable set search_path = '' as $$
  select lower(p_usuario) || '@usuarios.pole.app'
$$;

create function private.criar_conta(p_usuario text, p_senha text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := gen_random_uuid();
  mail text := private.email_de(p_usuario);
begin
  if length(p_senha) < 8 then
    raise exception 'A senha precisa de pelo menos 8 caracteres.' using errcode = 'P0001';
  end if;
  if exists (select 1 from auth.users where email = mail) or exists (select 1 from public.perfis where usuario = lower(p_usuario)) then
    raise exception 'Esse usuário já existe. Escolha outro.' using errcode = 'P0001';
  end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail,
    extensions.crypt(p_senha, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', mail, 'email_verified', true), 'email', now(), now());
  return uid;
end $$;

create function private.trocar_senha(p_user uuid, p_senha text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if length(p_senha) < 8 then
    raise exception 'A senha precisa de pelo menos 8 caracteres.' using errcode = 'P0001';
  end if;
  update auth.users set encrypted_password = extensions.crypt(p_senha, extensions.gen_salt('bf')), updated_at = now()
  where id = p_user;
  delete from auth.sessions where user_id = p_user;
end $$;

-- Só para nós (dono do app): cria a loja e a conta do gerente. Não é exposta no app.
create function private.criar_loja(p_loja text, p_gerente text, p_usuario text, p_senha text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  loja uuid;
begin
  insert into public.lojas (nome) values (p_loja) returning id into loja;
  insert into public.perfis (loja_id, user_id, usuario, nome, papel)
  values (loja, private.criar_conta(p_usuario, p_senha), lower(p_usuario), p_gerente, 'gerente');
  return loja;
end $$;

-- Gerente: cadastra um vendedor. Ele ganha o pacote de boas-vindas.
create function public.criar_vendedor(p_nome text, p_numero int, p_usuario text, p_senha text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  novo uuid;
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente cadastra vendedor.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.perfis where loja_id = private.minha_loja() and numero = p_numero) then
    raise exception 'Esse número já é de outro piloto.' using errcode = 'P0001';
  end if;
  insert into public.perfis (loja_id, user_id, usuario, nome, numero, papel)
  values (private.minha_loja(), private.criar_conta(p_usuario, p_senha), lower(p_usuario), trim(p_nome), p_numero, 'vendedor')
  returning id into novo;
  insert into public.presentes (vendedor_id, tipo, raridade) values (novo, 'boas-vindas', 'rara');
  return novo;
end $$;

create function private.vendedor_da_minha_loja(p_perfil uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid;
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente.' using errcode = 'P0001';
  end if;
  select user_id into uid from public.perfis
  where id = p_perfil and loja_id = private.minha_loja() and papel = 'vendedor';
  if not found then
    raise exception 'Vendedor não encontrado.' using errcode = 'P0001';
  end if;
  return uid;
end $$;

create function public.editar_vendedor(p_perfil uuid, p_nome text, p_numero int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.vendedor_da_minha_loja(p_perfil);
  if exists (select 1 from public.perfis where loja_id = private.minha_loja() and numero = p_numero and id <> p_perfil) then
    raise exception 'Esse número já é de outro piloto.' using errcode = 'P0001';
  end if;
  update public.perfis set nome = trim(p_nome), numero = p_numero where id = p_perfil;
end $$;

create function public.redefinir_senha(p_perfil uuid, p_senha text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.trocar_senha(private.vendedor_da_minha_loja(p_perfil), p_senha);
end $$;

-- Desligar: a conta não entra mais e o piloto sai da corrida; o histórico fica.
create function public.desligar_vendedor(p_perfil uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.vendedor_da_minha_loja(p_perfil);
begin
  update public.perfis set ativo = false where id = p_perfil;
  update auth.users set banned_until = '2999-12-31 00:00:00+00' where id = uid;
  delete from auth.sessions where user_id = uid;
end $$;

create function public.religar_vendedor(p_perfil uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente.' using errcode = 'P0001';
  end if;
  select user_id into uid from public.perfis
  where id = p_perfil and loja_id = private.minha_loja() and papel = 'vendedor' and not ativo;
  if not found then
    raise exception 'Vendedor não encontrado.' using errcode = 'P0001';
  end if;
  update public.perfis set ativo = true where id = p_perfil;
  update auth.users set banned_until = null where id = uid;
end $$;

-- Gerente: a regra nova vale do mês atual em diante.
create function public.salvar_regras(p_settings jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.sou_gerente() then
    raise exception 'Só o gerente muda as regras.' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_settings) <> 'object' or length(p_settings::text) > 4000 then
    raise exception 'Regras inválidas.' using errcode = 'P0001';
  end if;
  insert into public.regras (loja_id, vale_desde, settings, salvo_por)
  values (private.minha_loja(), date_trunc('month', private.hoje())::date, p_settings, private.meu_perfil())
  on conflict (loja_id, vale_desde) do update set settings = excluded.settings, salvo_em = now(), salvo_por = excluded.salvo_por;
end $$;

-- Gerente: encerra um GP que já terminou e dá o pacote do pódio (P1 Épico, P2 e P3 Raro).
create function public.encerrar_gp(p_mes date, p_podio uuid[]) returns void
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
    if exists (select 1 from public.perfis p where p.id = p_podio[i] and p.loja_id = loja and p.papel = 'vendedor') then
      insert into public.presentes (vendedor_id, tipo, raridade, ref, posicao)
      values (p_podio[i], 'podio', case when i = 1 then 'epica' else 'rara' end, to_char(p_mes, 'YYYY-MM'), i)
      on conflict do nothing;
    end if;
  end loop;
end $$;

-- ---------- Permissões das funções ----------

revoke execute on all functions in schema public from public, anon;
revoke execute on all functions in schema private from public, anon;
grant execute on function
  public.vendas_por_dia(), public.colecao_da_loja(), public.meu_saldo(), public.minhas_missoes(),
  public.abrir_pacote(text), public.abrir_presente(uuid), public.equipar(text),
  public.marcar_carros_vistos(text[]), public.escolher_carro(text), public.definir_foto(text),
  public.criar_vendedor(text, int, text, text), public.editar_vendedor(uuid, text, int),
  public.redefinir_senha(uuid, text), public.desligar_vendedor(uuid), public.religar_vendedor(uuid),
  public.salvar_regras(jsonb), public.encerrar_gp(date, uuid[])
to authenticated;
revoke execute on function private.criar_loja(text, text, text, text), private.criar_conta(text, text),
  private.trocar_senha(uuid, text) from authenticated;
alter default privileges in schema public revoke execute on functions from public, anon;

-- ---------- Fotos ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "fotos: ver as da minha loja" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select private.minha_loja())::text);
create policy "fotos: subir a minha" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select private.minha_loja())::text
              and storage.filename(name) like (select private.meu_perfil())::text || '-%');
create policy "fotos: apagar a minha" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select private.minha_loja())::text
         and storage.filename(name) like (select private.meu_perfil())::text || '-%');

-- ---------- Catálogo (igual a lib/event-cars.ts) ----------

insert into public.catalogo_cartas (id, raridade) values
  ('t90-hatch-clube', 'comum'), ('t90-seda-copa', 'comum'), ('t90-picape-box', 'comum'),
  ('t90-hatch-turismo', 'rara'), ('t90-cupe-grupo-a', 'rara'), ('t90-seda-turismo', 'rara');

-- Função que veio com o projeto: ninguém logado precisa chamar.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
