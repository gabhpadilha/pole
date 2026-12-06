# Pole

As vendas da equipe viram uma corrida. Cada mês é um Grande Prêmio, cada vendedor é um carro com número de corrida, e cada venda faz o carro andar no circuito. São duas corridas por GP: **carros** (1 casa por carro vendido) e **acessórios** (1 casa a cada R$ 1 mil). O histórico de todos os GPs e a galeria de troféus de cada vendedor ficam guardados.

> **Protótipo.** Tudo usa dados fictícios (`lib/data.ts`), sem banco e sem login. O "hoje" é fixo em 18/12/2026.

## Rodar

```bash
npm install
npm run dev
```

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4 e Lucide. O visual segue o design system do Pole (tokens em `app/globals.css`).

## Telas do esqueleto

Barra de baixo: **Início · GP · Eu · Gestão**. Embaixo da carta (Início e Eu): **Estatísticas · Conquistas · Objetivos**. Mapa das telas e regras do jogo no `CLAUDE.md`; como montar o PC em `docs/ambiente.md`.

Duas notas, a mesma conta: a **nota do mês** é a média com pesos das estatísticas do mês, cada uma pela regra da escola (meta = 70, recorde = 100), e decide a corrida do GP (pódio e vitória). A **nota geral**, a da carta, é a média das notas do mês de todos os GPs fechados e não zera na virada do mês. A carta mostra 3 pilares: Carros 65% (quantidade 45 + ticket médio 20), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5) e F&I 15%. O botão "Demonstrativo do cálculo da nota", no perfil do vendedor, mostra a conta inteira. O gerente muda tudo em Regras. O tier (Rua, Pista 70+, Elite 80+) segue a nota; cada carro sai de um objetivo e cai na garagem sozinho no GP em que o vendedor tem o tier. Detalhes em `docs/plano-cartas-e-garagem.md`.
No protótipo, foto, carro escolhido e regras ficam salvos só no aparelho. As artes de carta, carros e troféus vêm do Gemini depois.
