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

- **GP do mês** (`/`): a corrida do mês no tabuleiro e a classificação.
- **Pilotos** (`/pilotos`): as cartas da equipe, da maior nota para a menor.
- **Perfil** (`/vendedores/[id]`): carta com foto, garagem, galeria de cartas (uma por GP), sala de troféus e carreira.
- **Histórico** (`/historico`): recordes e GPs encerrados; cada GP tem o pôster do pódio (`/historico/[mês]`).
- **Gestão** (`/gestao`): importar vendas, regras da nota (meta vale 70, recorde vale 100) e equipe.

Nota da carta: carros × 70% + acessórios × 30%. A classe do carro (D, C, B, A, S, X) segue a nota; cada classe alcançada num GP destrava um carro na garagem.
No protótipo, foto, carro escolhido e regras ficam salvos só no aparelho. As artes de carta, carros e troféus vêm do Gemini depois.
