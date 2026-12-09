# Conhecimento · Engenharia

O que vale hoje, conferido no código em 2026-12-09. Decisões com data ficam em `decisoes.md`.

## Stack (`package.json`)
- Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript ^5 com `strict`, Tailwind CSS 4.3.3, Lucide.
- `@supabase/supabase-js`, `@supabase/ssr` e `server-only`. Sem shadcn.
- Alias `@/*` aponta para a raiz. Tokens no `@theme` de `app/globals.css`.
- `AGENTS.md`: a doc do Next instalado está em `node_modules/next/dist/docs/`; ler antes de escrever código Next.

## Next 16 em uso
- `next.config.ts`: `cacheComponents`, `partialPrefetching`, `experimental.serverActions.bodySizeLimit: "3mb"` (foto).
- Tudo que lê a loja (cookies) fica dentro de `<Suspense>`; o layout põe Suspense na barra lateral, no cabeçalho e na barra de baixo. Sem `generateStaticParams`.
- `proxy.ts` (o antigo middleware) renova a sessão e manda para `/entrar` quem não entrou. Públicas: `/entrar` e `/como-funciona`.
- Server Actions chamam `refresh()` de `next/cache` depois de gravar.
- `PageProps` vem do typegen: em clone limpo rode `npx next typegen` antes do `tsc`.
- Tailwind sem PostCSS (loader `@tailwindcss/turbopack`). Não usar `--webpack`.

## Banco (Supabase)
- Projeto `vrcrpqmepavxjmdgyafn`, organização poleapp, `sa-east-1`, plano grátis. Schema em `supabase/migrations/20261209120000_schema.sql`.
- Tabelas: `lojas`, `perfis` (gerente e vendedores, `user_id` → `auth.users`; `corre` = gerente que também corre, só pelo SQL), `vendas`, `gps` (linha só quando o GP é encerrado), `regras` (`vale_desde`), `catalogo_cartas`, `colecao`, `fichas_movimentos`, `missoes` (com `fichas`), `fichas_movimentos` (motivos `pacote`, `repetida`, `ajuste` e `equipe`, o bônus do chefe de equipe pago no `encerrar_gp`), `config_missoes` (missões ligadas e desafios do gerente), `presentes`. Bucket privado `fotos`.
- RLS: cada um só vê a própria loja; o vendedor vê só as próprias vendas e a própria economia; ninguém escreve direto na economia. Escrita por RPCs: equipe (`criar_vendedor`, `editar_vendedor`, `redefinir_senha`, `desligar_vendedor`, `religar_vendedor`), `salvar_regras`, `salvar_missoes`, `encerrar_gp`, economia (`abrir_pacote`, `abrir_presente`, `equipar`, `escolher_carro`, `definir_foto`, `marcar_carros_vistos`).
- Triggers de venda: sem data futura, só o mês atual ou o anterior, e só GP aberto. "Hoje" é o de São Paulo (`private.hoje()`).
- Loja nova e conta do gerente: `select private.criar_loja(nome, nome_gerente, usuario, senha)` pelo SQL (só nós).
- Painel do Supabase (2026-12-09, feito pelo dono): cadastro aberto desligado, link mágico e código por e-mail desligados, senha mínima de 8. A proteção contra senha vazada só existe no plano Pro: fica desligada.
- Funções da Vercel em São Paulo (`vercel.json`, `gru1`), ao lado do banco.
- **Sem chave secreta** em lugar nenhum do app. Variáveis (públicas, também na Vercel): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Local: `.env.local` (ignorado pelo git).
- Sem as variáveis: **modo demonstração** com `lib/data.ts` (hoje fixo em 18/12/2026, nada salvo, cookie `pole_eu` escolhe o piloto).

## Camada de dados
- `lib/store.ts` (`server-only`): `await loadStore()` uma vez por pedido (React `cache`), depois acessores síncronos (`getSellers`, `getMonths`, `getResults`, `getMe`…). `lib/current-seller.ts`: `getMe`, `getViewer`, `requireManager`.
- `lib/economy-server.ts`: Box e Garagem. `lib/economy.ts`: só funções puras.
- Ações: `app/gestao/_actions/manager.ts` (equipe, vendas, importação, regras, GP), `app/box/_actions/economy.ts`, `app/eu/_actions/photo.ts`, `app/entrar/_actions/auth.ts`.

## Recorte da foto (igual ao Cancha, desde 2026-12-10)
- Server Action `app/eu/_actions/segment-photo.ts` (exige login fora do modo demonstração; JPG, PNG ou WebP de até 3 MB) devolve a máscara; o aparelho enquadra (`lib/photo/cutout.ts`) e o `savePhoto` grava. Ordem, tudo grátis: Space do Hugging Face (`lib/photo/hf-matte.ts`, `HF_SPACE_URL` + `HF_TOKEN`; hoje o mesmo Space do Cancha, divide os 5 min de GPU por dia; para trocar, só a variável), remove.bg grátis (`REMOVE_BG_API_KEY`, 50 por mês) e MODNet local (`lib/photo/person-matte.ts`). Sem rede, MediaPipe no aparelho (`public/mediapipe/`, o WASM é copiado no `postinstall`).
- `.npmrc` pula o CUDA do `onnxruntime-node`; o `next.config.ts` inclui o modelo e a `libonnxruntime.so.1` só na rota `/eu` e corta binários de macOS, Windows e ARM (função com ~85 MB; limite 250 MB). Atualizou o pacote: confira o `.nft.json` de `/eu`.
- Falta conferir se o plano grátis do remove.bg continua depois da mudança para a Leonardo.Ai (1º/12/2026).

## Comandos
- `npm run dev`, `npm run build`, `npm run lint`, `npm run type-check`. Produção local: `npm run build` e `npx next start -p 3100`.
- Na nuvem do Claude, o Node só alcança o Supabase com `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Stop hook `.claude/hooks/check.sh`: type-check e lint no fim do turno.

## Pendências
- Loja "Lelac Hyundai Pato Branco" (conferido no banco em 2026-12-09): o gerente de verdade é `paulohenrique` (Paulo Henrique, chefe de equipe) e o acesso do dono é `master` ("Acesso do dono", gerente que não corre). O `master` ganhou 4.080 fichas de ajuste para ver as animações. Ainda sem vendedores e sem vendas.
- Encerramento automático do GP no dia 5 e missões de segunda: hoje as missões são calculadas na hora; o GP é encerrado pelo gerente.
- Sem testes automatizados; só type-check, lint, build e o percurso com Playwright.
