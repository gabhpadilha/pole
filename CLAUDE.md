# CLAUDE.md

Guia do Claude Code neste repositório.

Regras do Next.js mantidas pelo `next dev` (leia a doc da versão instalada antes de escrever código Next):
@AGENTS.md

## 🏁 O que é o Pole

O **Pole** transforma as vendas da equipe de uma concessionária numa corrida. Cada mês é um **GP**, cada vendedor é um piloto com número e carta, e cada venda faz o carro andar no circuito. O Pole é dos dois sócios: o dono do app e um amigo do ramo de concessionárias. É um projeto **separado do Cancha Club**, mas copia de lá o que deu certo (carta, nota, telas e jeito de trabalhar). Nunca mexa no repositório do Cancha por causa do Pole.

**Estado atual (2026-12-06):** protótipo com dados fictícios (`lib/data.ts`), sem banco e sem login, no ar em https://pole-green.vercel.app. O "hoje" é fixo em 18/12/2026. Foto, carro em uso, regras e GP encerrado ficam salvos só no aparelho (localStorage). **Próximo passo: o banco no Supabase** (ver "Supabase" abaixo).

Design mobile-first: o vendedor usa no celular.

## 📐 Regras do jogo (decididas com o dono)

Os detalhes e o porquê de cada decisão estão em `docs/criterios-novos.md` e `docs/plano-cartas-e-garagem.md`. Leia antes de mexer em nota, GP ou carta.

- **Nota do mês:** média com pesos das estatísticas do mês. Cada estatística vira nota pela régua da escola: meta = 70, recorde da loja = 100, linear. Só o recorde em tudo dá 100; fora isso o máximo é 99. É ela que ordena o GP, **com uma casa decimal** (79,2 na frente de 79,1); só se der igual até a casa decimal desempata quem vendeu mais carros.
- **Nota geral:** média das notas do mês de todos os GPs fechados. É a da carta, inteira, e não zera quando o mês vira. O app sempre deixa claro qual das duas está mostrando.
- **Três pilares na carta:** Carros (quantidade 45 + ticket médio do carro 20), Acessórios (R$ 10 + % com acessório 5 + R$ por carro 5) e F&I 15. A constância está fora da nota (peso 0). O gerente muda metas, recordes e pesos em Regras.
- **Tier:** Rua, Pista (70+), Elite (80+), pela nota. Os carros da garagem saem dos objetivos.
- **GP:** o mês do calendário. Começa sozinho no dia 1º. Depois que o mês vira, o GP espera o **gerente encerrar** (Gestão → Encerrar o GP); até lá, venda com data desse mês ainda entra nele. Ao encerrar, a revelação mostra P3, P2, o vencedor e a classificação completa.
- **Pódio e vitória** saem só da nota do mês. Carros e Acessórios são classificações à parte (e recordes da loja).
- **Rejeitado:** sistema de pontos na corrida (confundiu). **Troca do seminovo** (ideia para depois): só pontua se o carro entrou pela avaliação ou menos.
- **Sem informação repetida:** o que está na carta não se repete ao lado dela. Antes de pôr um número numa tela, confira se ele já aparece ali.

## 🧭 Telas

Barra de baixo com 4 itens: **Início · GP · Eu · Gestão**. Embaixo da carta (Início e Eu) ficam os atalhos **Estatísticas · Conquistas · Objetivos**.

- **Início** (`/`): Agora, carta com posição e nota do mês no GP, novidades e Placar.
- **GP** (`/gp`, `/pilotos`, `/historico`): corrida, cartas da equipe e histórico com pôster do pódio.
- **Perfil** (`/vendedores/[id]`): abas Estatísticas (Resumo, Vendas, Histórico) e Conquistas (carros, troféus, galeria de cartas); botão "Demonstrativo do cálculo da nota".
- **Objetivos** (`/objetivos`), **Eu** (`/eu`), **Gestão** (`/gestao`: nova venda, encerrar o GP, importar, regras, equipe; só o gerente).

## 🛠️ Stack

- Next.js 16.4.6 (App Router, Turbopack, `cacheComponents`), React 19.3, TypeScript `strict`, Tailwind CSS 4 (CSS-first, tokens no `@theme` de `app/globals.css`, entra por loader do Turbopack, sem PostCSS), Lucide.
- **Planejado:** Supabase (`@supabase/ssr` + `@supabase/supabase-js`, CLI como devDependency), login por usuário como no Cancha.
- Vercel: projeto `pole`, publica a `main`.

## 🗄️ Supabase (ainda não criado)

- **O projeto fica na conta do sócio**, não na do dono do app: o plano grátis deixa 2 projetos ativos por pessoa e o dono já usa os dois (Cancha e outro). O sócio é Owner; o dono entra como **Developer** na organização dele.
- **Nunca** rode comandos nos projetos do Cancha (`kmpdmbowtkzxmsanddio`) nem no `vitrine-guaratuba`. Antes de qualquer comando do Supabase, confira o `project_ref` do Pole.
- Fluxo de migration: `npx supabase migration new <nome>` → SQL → `npx supabase db push --dry-run` → ok do dono → `npx supabase db push` → regenerar os tipos.
- Segredos só no servidor. `NEXT_PUBLIC_*` só para a URL e a chave publicável. Modelo em `.env.example`.

## 💻 Ambiente e comandos

Passo a passo para montar o PC em `docs/ambiente.md`. No PC do dono: VS Code + WSL (Ubuntu), Node 20 via nvm.

- `npm run dev` (porta 3000) · `npm run build` · `npm run lint` · `npx tsc --noEmit` (tipos)
- Num clone limpo, rode `npx next typegen` antes do `tsc`, senão faltam os tipos `PageProps`/`LayoutProps`.
- Conferir a tela: Playwright em 390×844, com `npx next start -p 3100` depois do build.

## ✍️ Código

- Server Components por padrão; `'use client'` só nas folhas. Componente que lê cookies ou dado não cacheado fica atrás de `<Suspense>`.
- Mutações só por Server Actions; nunca Supabase direto num Client Component.
- Sem `any`; Tailwind para estilo; arquivos em kebab-case; comentários em pt-BR.
- Commits em inglês, no imperativo.

## 🤝 Como trabalhar com o dono

- **Sempre em pt-BR**, na conversa, na UI e na documentação.
- **Ciclo:** implementar → tipos, lint e build → prints no tamanho do celular → perguntar **"Coloco na main?"**. Só sobe na `main` com o ok dele (a Vercel publica a `main`). Trabalhe numa branch.
- **Mudança visual grande:** mande a prévia (prints com dados fictícios) antes de fechar.
- **Banco de produção:** dry-run e ok do dono antes de aplicar.
- **Sem custos:** só planos grátis.
- **Nunca** imprima nem peça chaves secretas no chat; `.env.local` só para ver se a variável existe.
- Decisão nova do dono: registre em `docs/criterios-novos.md` com a data e corrija este arquivo se mudar algo daqui.
- Respostas curtas; mostre o diff, não o arquivo inteiro.

## 🧰 Skills e MCPs

- **Skills** em `.claude/skills/` (as externas ficam em `.agents/skills/`, com a origem em `skills-lock.json`): `frontend-design`, `emil-design-eng`, `animate` e `mobile-native` para UI; `copywriting` para textos; `supabase` e `supabase-postgres-best-practices` para o banco; `vercel-react-best-practices`, `web-design-guidelines`, `webapp-testing` e `security-and-hardening`; `brainstorming` e `grilling` para planejar. As regras deste arquivo vencem as das skills.
- **MCPs** em `.mcp.json`: Supabase (só leitura), Vercel e Context7 (documentação de bibliotecas). Na primeira vez, rode `/mcp` no Claude Code para entrar em cada um.
