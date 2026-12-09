# CLAUDE.md

Guia do Claude Code neste repositório. Regras do Next.js mantidas pelo `next dev` (ler a doc da versão instalada antes de escrever código Next):
@AGENTS.md

## 🏁 Contexto do projeto

O **Pole** transforma as vendas de uma concessionária numa corrida. Cada mês é um Grande Prêmio, cada vendedor é um piloto com número de corrida, e cada venda faz o carro dele andar no circuito. A **nota do mês** decide o pódio do GP. A **nota geral** (média das notas do mês) vai na carta do piloto.

- **Quem usa:**
  - **vendedores**, no celular;
  - **o gerente da loja**, que é o administrador: lança as vendas, ajusta as regras e encerra o GP.
- **O dono do app** cuida do design e do produto.
- Mobile-first é inegociável.

**Estado atual:** protótipo sem banco e sem login.
- Os dados são fictícios (`lib/data.ts`), e o "hoje" é fixo em 18/12/2026.
- Foto, carro escolhido, regras e GP encerrado ficam salvos só no aparelho.
- Telas e rotas: `README.md`.

**Foco agora (combinado em 2026-12-07):**
- Visual e gamificação primeiro, depois banco e login.
- Marca: **Grade de largada** (preto, branco e um vermelho; manual em `docs/marca/manual-de-marca.html`). O retrô anos 90 / VHS ficou como tema do evento Temporada 90.
- Plano de gamificação "que roda sozinha" (fichas, missões, pacotes, skins, calendário de edições): `docs/plano-gamificacao.md`.

## 🧭 Setores (como o trabalho é organizado, desde 2026-12-08)

O dono do app fala só com a conversa principal, a **Direção**. A Direção:
- identifica o assunto;
- carrega a skill do setor;
- manda o trabalho pesado ou mecânico para um subagente;
- junta o resultado e confere antes de mostrar.

Cada setor é uma pasta em `.claude/skills/setor-<nome>/` com estes arquivos:
- `SKILL.md`: o que é, quando usar e o que ler.
- `conhecimento.md`: o que vale hoje.
- `decisoes.md`: decisões com data e motivo, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

A organização foi copiada da do Cancha Club, outro app do dono, e enxugada para o Pole.

| Setor | Pasta | Assuntos |
|---|---|---|
| Estúdio de cartas | `setor-cartas` | carta do piloto, molduras e skins, raridades, edições do calendário, tema retrô, carros e pinturas, artes do Gemini, prompts |
| Corrida | `setor-corrida` | GP do mês, nota do mês e geral, regras e pesos, tiers, tabuleiro, classificação, encerramento e pódio, troféus, lançar e importar vendas |
| Economia do jogo | `setor-economia` | fichas, missões da semana, pacotes, Box, chances, repetidas, prêmios do pódio, garagem e coleção |
| Interface | `setor-interface` | telas, navegação, design system, foto do piloto, estados vazios, acessibilidade, revisão de UI/UX |
| Engenharia | `setor-engenharia` | Next 16, dados (de `lib/data.ts` para Supabase), login, deploy na Vercel, segurança, rota do remove.bg, serviços e cotas |
| Negócio | `setor-negocio` | venda para concessionárias, o sócio, preço, versão da montadora, Academia, marca, LGPD |

### Regra da Direção

- **Carregar o setor antes de trabalhar.** Antes de trabalhar num assunto, carregue a skill do setor. Pedido que toca dois setores carrega os dois.
- **Decisão nova vai para o setor.** Decisão nova do dono vai para o `decisoes.md` do setor, com data e motivo. Se muda algo do `conhecimento.md`, corrija lá também. **Não acrescente decisões neste arquivo:** aqui fica só o que vale para todo o projeto.
- **Só a Direção junta na `main`, e só com o ok do dono.** Outras sessões trabalham na própria branch e avisam a Direção quando terminam. Antes de começar, toda sessão faz `git fetch` e parte da branch mais nova.
- **Subagentes ficam em `.claude/agents/`,** para trabalho pesado, mecânico ou isolado.
  - Começam pelo `SKILL.md` do setor.
  - Devolvem só o resumo.
  - Nunca decidem o que é do dono, fazem commit, push ou publicam, nem gastam dinheiro.

| Subagente | Modelo | Setor | Para quê |
|---|---|---|---|
| `conferencia-tela` | Haiku | Interface | rodar type-check, lint e build e tirar prints das telas no tamanho do celular; devolve o que falhou e os caminhos dos prints |
| `montagem-cartas` | Sonnet | Estúdio de cartas | montar carta, moldura ou carro a partir das artes e gerar prévias |
| `pesquisa` | Sonnet | Negócio e Engenharia | pesquisar fornecedores, preços, concorrentes e referências, com fontes e datas |
| `auditoria-engenharia` | Opus | Engenharia | auditoria de segurança e desempenho (só lê) |

- **Modelo de cada subagente** (para economizar tokens): antes de chamar um subagente, a Direção carrega a skill `escolher-modelo` e passa o `model` dela:
  - `haiku` para o mecânico;
  - `sonnet` para o dia a dia;
  - `opus` para banco, segurança e o que é arriscado.
- **Skills da Direção** (valem para todo o projeto):
  - `escolher-modelo`: o modelo de cada subagente.
  - `organizar-pedido`: pedido grande ou vago vira Objetivo/Contexto/Pronto é/Evitar/Como conferir.
  - `passagem`: handoff ao trocar de sessão, em `docs/agentes/passagens/`.
  - `limpeza-setores`: faxina semanal da memória do projeto, só com o ok do dono.
  - `revisao-do-dia`: propõe melhorias nos setores a partir das conversas, sem aplicar.
  - `linha-de-montagem`: o passo a passo de um evento: carros com a plotagem do mês, a carta de cada carro, o troféu e a ligação no app.
- **Skills externas:** as regras do setor sempre vencem a skill externa. Cada setor lista as suas no próprio `SKILL.md`.

## 🛠️ Tech stack

- **Next.js 16.4.6** (App Router, Turbopack, Cache Components), React 19.3, TypeScript 5 (`strict`), Tailwind CSS 4 e Lucide.
- **Sem banco, sem login e sem shadcn por enquanto.** O Supabase e a Vercel estão conectados à sessão, mas o app ainda não usa nenhum dos dois.
- **Tailwind entra por um loader do Turbopack** (`turbopack.rules['*.css']` em `next.config.ts`), sem `postcss.config`. Não adicione PostCSS nem rode com `--webpack`.
- **Tokens** no bloco `@theme` de `app/globals.css`. Não existe `tailwind.config.ts`.

## 💻 Comandos

- `npm run dev`: servidor local na porta 3000. Para conferir a produção: `npm run build` e depois `npx next start -p 3100`.
- `npm run lint`: ESLint.
- `npm run type-check`: `tsc --noEmit`. Num clone limpo ou depois de apagar `.next`, rode `npx next typegen` antes; sem isso, o `tsc` acusa `Cannot find name 'PageProps'`.
- O hook `.claude/hooks/check.sh` roda type-check e lint no fim de cada turno em que houve mudança de código.

## 🏗️ Arquitetura

- **Rotas** em `app/`, cada uma com `page.tsx` (Server Component) e, quando precisa, `_components/` e `_actions/`.
- **Código compartilhado na raiz:**
  - `components/`: componentes usados por mais de uma rota;
  - `lib/`: regras e contas (nota, tiers, garagem, classificação);
  - `hooks/`: o que é salvo no aparelho.
- **Server Components por padrão.** `'use client'` só nas folhas da árvore.
- **Cache Components ligado** (`cacheComponents` e `partialPrefetching`):
  - componente que lê `cookies()` ou `params` precisa de um `<Suspense>` acima dele;
  - "quem é você" vem do cookie, lido por `lib/current-seller.ts`.
- **Rotas antigas redirecionam** em `next.config.ts`: `/pilotos`, `/objetivos` e `/vendedores/:id/garagem`.

## ✍️ Estilo de código

- Nunca `any` explícito: use `unknown` e uma checagem de tipo.
- Tailwind para tudo. Variável CSS por `style` só para o que sai de dado, como a cor do tier na carta.
- Arquivos em kebab-case e componentes em PascalCase.
- Commits em inglês, no imperativo, terminando com as linhas de atribuição pedidas pela sessão.

## 🤝 Como trabalhar com o dono do app

- **Sempre em pt-BR** nas respostas, nos textos da UI e na documentação. Só commits e nomes de código em inglês.
- **Ciclo de cada pedido:**
  1. implementar;
  2. rodar type-check, lint e build;
  3. conferir a tela no tamanho do celular;
  4. registrar no `decisoes.md` do setor;
  5. commitar na branch de trabalho e subir.
- **UI nova ou mudança visual grande:** mandar uma prévia (print no tamanho do celular) e esperar a aprovação.
- **O dono tem pouco tempo e prefere plano enxuto.** O app tem que funcionar sozinho sem ele lançar evento todo mês (`docs/plano-gamificacao.md`).
- **Nunca imprimir nem pedir chaves secretas.** Ler `.env*` só para saber se a variável existe.
- **Repositório do Cancha Club** (`gabhpadilha/peladApp`): **só leitura**, como referência. Nada é alterado lá. Todas as mudanças e pushes vão para o Pole (decisão do dono em 2026-12-08).

## 💰 Economia de contexto

- Antes de ler um arquivo inteiro, procure com grep e leia só o que precisa.
- Exploração grande vai para um subagente (Explore, em `haiku`) e volta só o resumo.
- Mostre o diff, não o arquivo completo.
- Não repita o que já foi decidido na sessão.
- Se a conversa ficou longa ou o assunto mudou, use a skill `passagem` e proponha uma sessão nova.
- Respostas curtas por padrão.
