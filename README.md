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
