# Pole

As vendas da equipe viram uma corrida. Cada mês é um Grande Prêmio, cada vendedor é um carro com número de corrida, e cada venda faz o carro andar no circuito. São duas corridas por GP: **carros** (1 casa por carro vendido) e **acessórios** (1 casa a cada R$ 1 mil). O histórico de todos os GPs e a galeria de troféus de cada vendedor ficam guardados.

> **Protótipo.** Tudo usa dados fictícios (`lib/data.ts`), sem banco e sem login. O "hoje" é fixo em 18/12/2026.

## Telas

- `/`: GP do mês, com circuito e torre de classificação nas duas corridas.
- `/vendedores/[id]`: perfil com números da carreira, melhores meses, galeria de troféus e GP a GP.
- `/historico`: recordes da loja e o pódio de cada GP encerrado.
- `/importar`: o gestor envia o CSV de vendas e confere antes de lançar (`public/exemplo-vendas.csv`). No protótipo, nada é salvo.

## Rodar

```bash
npm install
npm run dev
```

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4 e Lucide. O visual segue o design system do Pole (tokens em `app/globals.css`).

## Telas do esqueleto

Barra de baixo: **Início · GP · Objetivos · Eu · Gestão**.

- **Início** (`/`): novidades (lançamentos, pódio, recordes), o top 3 do GP e a sua carta.
- **GP** (`/gp`): abas internas **Corrida** (tabuleiro e classificação), **Pilotos** (`/pilotos`, as cartas da equipe) e **Histórico** (`/historico`, com o pôster do pódio de cada GP).
- **Objetivos** (`/objetivos`): os carros do lançamento por tier, com objetivo e progresso.
- **Eu** (`/eu`): o seu piloto (carta, foto, garagem, galeria, troféus). Sem login no protótipo: pergunta "quem é você?" uma vez.
- **Gestão** (`/gestao`): importar vendas, regras da nota e equipe. No app de verdade, só o gerente vê.

Nota da carta: carros × 70% + acessórios × 30%. O tier (Rua, Pista 70+, Elite 80+) segue a nota; cada carro sai de um objetivo e cai na garagem sozinho no GP em que o vendedor tem o tier. Detalhes em `docs/plano-cartas-e-garagem.md`.
No protótipo, foto, carro escolhido e regras ficam salvos só no aparelho. As artes de carta, carros e troféus vêm do Gemini depois.
