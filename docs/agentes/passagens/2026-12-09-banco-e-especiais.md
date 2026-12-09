# Pacotes por raridade feitos; próximo: banco no Supabase e as épicas e lendárias · 2026-12-09
Branch: `claude/cartas-retro-2026-12-08-u5mb6x`, igual à `main` no código (tudo já foi para a main com o ok do dono).
Setor(es): Engenharia (banco, o próximo); Estúdio de cartas (épicas e lendárias); Economia (feito).

## Decidido (e por quê)
- **Pacotes por raridade, sem loot box** (2026-12-08, em `setor-economia/decisoes.md`): Comum 60, Rara 150, Épica 400, Lendária 800; cada um traz 1 carro com a carta que o piloto ainda não tem; cumulativo entre eventos; fichas não vencem.
- **Garagem = coleção**: só os carros tirados nos pacotes, mais o hatch de largada. A galeria guarda só os troféus mensais.
- **Comum e rara:** a carta é feita em código e só o carro vem do Gemini. **Épica e lendária:** carta e carro vêm do Gemini. No pacote, comum e rara aparecem paradas; épica e lendária chegam com vídeo.
- **Banco:** o Supabase do Pole fica na organização **pole-app**, que é do amigo (sócio) do dono. O dono é membro dela, porque a conta dele já usou os projetos grátis. Ele pediu um projeto em **São Paulo** e disse "tá feito"; falta confirmar.
- O "Marcos" e os dados de `lib/data.ts` são só exemplo. Com o banco, entram o acesso do gerente e o dos vendedores.

## Feito
- Pacotes por raridade, abertura com um carro só e textos reescritos (`lib/economy.ts`, `app/box/`).
- Vidros do Cupê Grupo A refeitos à mão (lado e 3/4), com `scripts/carros/vidro.py`, cujos polígonos estão no topo do script.
- Tudo foi para a `main`.

## Falta (em ordem)
1. **Conferir o Supabase:** `list_projects` tem que mostrar o projeto novo da pole-app, em `sa-east-1` (São Paulo). Se não aparecer, o dono precisa reconectar o conector em claude.ai/customize/connectors escolhendo a organização **pole-app**, e abrir outra sessão.
2. **Plano do banco para o dono aprovar, antes de criar qualquer coisa:**
   - tabelas: lojas, vendedores, vendas, GPs, regras, e fichas e coleção (hoje no aparelho, em `pole:economia:<id>`);
   - RLS: o gerente vê a loja toda; o vendedor vê as próprias fichas e a classificação;
   - login.
   Usar o subagente em `opus`, que é a regra da Engenharia. Começar pelo `setor-engenharia/conhecimento.md`.
3. **Épicas e lendárias** (pode ir numa sessão própria, pelo setor de cartas e pela skill `linha-de-montagem`): GT Flecha primeiro (`docs/eventos/roteiros/10-gt-flecha.md`); depois os roteiros dos pares 7, 8, 9, 11 e 12 (`docs/eventos/temporada-90.md`).
4. Troféu do mês da Temporada 90.

## Arquivos que importam
- `lib/economy.ts`, `lib/event-cars.ts`, `lib/skins.ts`
- `app/box/_components/`, `app/garagem/_components/car-collection.tsx`, `components/car-card.tsx`, `components/pack-stage.tsx`
- `docs/eventos/temporada-90.md`, `docs/plano-gamificacao.md`
- `scripts/carros/pintar.py` e `scripts/carros/vidro.py`

## Tentado e não deu certo (e por quê)
- **Vidro automático (sem polígono):** vaza para a lataria branca (Hatch Clube, caçamba da Picape). Vidro só à mão, carro a carro.
- **Conector do Supabase nesta sessão:** ao reconectar, a sessão perde o acesso ("MCP server not allowed"). Mudança no conector só vale em sessão nova.
- **`api.supabase.com` pelo proxy:** mostra outra conta (só o peladApp). Não usar para o Pole.

## Atualização 2026-12-09 (sessão seguinte)
- **Supabase conferido:** o conector apareceu no meio da sessão e mostra o projeto `vrcrpqmepavxjmdgyafn` na organização poleapp, em `sa-east-1`. (`api.supabase.com` pelo proxy continua no peladApp: não usar.)
- **Dono decidiu:** banco do zero (tudo no app é exemplo; o amigo, como gerente, cadastra os vendedores) e só serviços grátis. Em `setor-engenharia/decisoes.md`.
- **Plano do banco escrito** (subagente em `opus`): `docs/plano-banco.md`, com 4 decisões para o dono no topo.

## Atualização 2026-12-09 (banco ligado) · branch `claude/lucid-wozniak-wm9ybj`
- Schema aplicado no Supabase; o app inteiro lê e grava no banco (login, Equipe, Nova venda, Importar, Regras, Encerrar GP, Box, Garagem, foto). Sem chave secreta. Detalhes em `setor-engenharia/conhecimento.md`.
- Conferido: type-check, lint, build e o percurso no celular com o gerente e a vendedora de teste (Playwright, sem erros).
- Variáveis públicas do Supabase já estão na Vercel. A `main` ainda não tem esse código.

- Com o ok do dono, foi para a `main`. Banco limpo; criada a "Loja Teste" com o gerente `master` (acesso de teste do dono, para testar em produção). A senha foi passada ao dono no chat e não fica no repositório.

## Esperando o dono
- Nome da loja, nome e usuário do gerente (o amigo), quando terminarem os testes: criar com `private.criar_loja` e decidir se a "Loja Teste" é apagada.
- No painel do Supabase: desligar o cadastro aberto e ligar a proteção contra senha vazada.
- Mandar as artes do GT Flecha.
