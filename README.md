# Pole

As vendas da equipe viram uma corrida. Cada mês é um Grande Prêmio, cada vendedor é um carro com número de corrida, e cada venda faz o carro andar no circuito. A **nota do mês** decide a corrida: pódio e vitória saem dela. O histórico de todos os GPs e as cartas de cada vendedor ficam guardados.

> **Protótipo.** Tudo usa dados fictícios (`lib/data.ts`), sem banco e sem login. O "hoje" é fixo em 18/12/2026.

Como o trabalho é organizado (setores, subagentes e modelos): `CLAUDE.md`.

## Rodar

```bash
npm install
npm run dev
```

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4 e Lucide. O visual segue o design system do Pole (tokens em `app/globals.css`).

## Telas

Barra de baixo com 5 abas: **Início · Corrida · Box · Garagem · Eu**. A navegação foi simplificada em 2026-12-07: a carta aparece num lugar só, a corrida tem uma classificação só (pela nota) e não há abas dentro de abas.

- **Início** (`/`): a sua posição no GP em andamento (P, nota do mês, distância para quem está perto), as novidades e os 3 primeiros.
- **Corrida** (`/gp`): o tabuleiro e a classificação pela nota do mês, os destaques (mais carros, mais acessórios) e o link para os **GPs anteriores** (`/historico`, com o pôster do pódio de cada GP). Tocar num nome abre o perfil do colega (`/vendedores/[id]`).
- **Box** (`/box`): as suas fichas (vendas do GP + missões + repetidas − gastas), as 3 missões da semana, os pacotes de presente (boas-vindas e prêmio do pódio) e a edição do mês, com o pacote de 3 molduras por 100 fichas e a revelação item a item. Fichas e coleção ficam no aparelho.
- **Garagem** (`/garagem`): o carro na pista e, por tier, os carros que você tem (toque para correr com ele) e os que faltam, com o objetivo e o progresso. Embaixo, **Molduras** (`#molduras`): a coleção e a moldura que vai na carta.
- **Eu** (`/eu`): o seu perfil, o mesmo que os colegas veem: a carta, vitórias, pódios e carros, "Como sai a nota", o último GP, troféus, GP a GP e as cartas de cada GP. Embaixo: **Como funciona** (`/como-funciona`, todas as regras num lugar), **Gestão** e trocar de piloto. Sem login no protótipo: pergunta "quem é você?" uma vez.
- **Gestão** (`/gestao`): encerrar o GP, nova venda, importar planilha, regras da nota e equipe (cores dos pilotos). No celular abre pelo Eu; no PC fica no pé da barra lateral. No app de verdade, só o gerente vê.
- **Estúdio** (`/estudio`, fora da navegação): prévia das cartas novas antes de entrarem no app. Hoje mostra a carta retrô nos três tiers ao lado da carta de hoje.

Duas notas, a mesma conta: a **nota do mês** é a média com pesos das estatísticas do mês, cada uma pela regra da escola (meta = 70, recorde = 100), e decide a corrida do GP (pódio e vitória). A **nota geral**, a da carta, é a média das notas do mês de todos os GPs fechados e não zera na virada do mês. A carta mostra 3 pilares: Carros 65% (quantidade), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5) e F&I 15%. O botão "Demonstrativo do cálculo da nota", no perfil do vendedor, mostra a conta inteira. O gerente muda tudo em Regras. O tier (Rua, Pista 70+, Elite 80+) segue a nota; cada carro sai de um objetivo e cai na garagem sozinho no GP em que o vendedor tem o tier. Detalhes em `docs/plano-cartas-e-garagem.md`.
No protótipo, foto, carro escolhido, cores e regras ficam salvos só no aparelho. Para tirar o fundo da foto, o servidor precisa da variável `REMOVE_BG_API_KEY` (remove.bg); sem ela, a foto é salva sem recorte. As artes de carta, carros e troféus vêm do Gemini depois.
