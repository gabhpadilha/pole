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

Barra de baixo: **Início · GP · Carreira · Objetivos · Eu · Gestão**. A disposição das telas copia a do Cancha Club (aprovada pelo dono em 2026-12-05).

- **Início** (`/`): saudação, **Agora** (GP fechando, pódio do último GP), **Minha carta** (nota, tier, posição, carros e acessórios do GP), novidades e o **Placar** (Carros | Acessórios | Nota).
- **GP** (`/gp`): abas internas **Corrida** (tabuleiro e classificação), **Pilotos** (`/pilotos`, as cartas da equipe) e **Histórico** (`/historico`, com o pôster do pódio de cada GP).
- **Carreira** (`/carreira` → `/vendedores/[id]`, o mesmo perfil que abre em Pilotos): aba **Estatísticas** (Resumo com próximo tier, destaques e radar das 5 estatísticas contra a média da loja; Vendas; Histórico com a nota por GP) e aba **Garagem** (`/vendedores/[id]/garagem`: as conquistas, com carros por tier, troféus e galeria de cartas).
- **Objetivos** (`/objetivos`): os carros do lançamento por tier, com objetivo e progresso.
- **Eu** (`/eu`): a sua carta, atalhos para a Carreira, foto e carro em uso. Sem login no protótipo: pergunta "quem é você?" uma vez.
- **Gestão** (`/gestao`): importar vendas, regras da nota e equipe. No app de verdade, só o gerente vê.

Duas notas, a mesma conta: a **nota do mês** é a média com pesos das estatísticas do mês, cada uma pela regra da escola (meta = 70, recorde = 100), e decide a corrida do GP (pódio e vitória). A **nota geral**, a da carta, é a média das notas do mês de todos os GPs fechados e não zera na virada do mês. A carta mostra 3 pilares: Carros 65% (quantidade 45 + ticket médio 20), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5) e F&I 15%. O botão "Demonstrativo do cálculo da nota", no perfil do vendedor, mostra a conta inteira. O gerente muda tudo em Regras. O tier (Rua, Pista 70+, Elite 80+) segue a nota; cada carro sai de um objetivo e cai na garagem sozinho no GP em que o vendedor tem o tier. Detalhes em `docs/plano-cartas-e-garagem.md`.
No protótipo, foto, carro escolhido e regras ficam salvos só no aparelho. As artes de carta, carros e troféus vêm do Gemini depois.
