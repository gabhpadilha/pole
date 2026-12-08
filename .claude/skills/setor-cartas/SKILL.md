---
name: setor-cartas
description: Setor Estúdio de cartas do Pole. Use para a carta do piloto (layout, nota, tier, foto, número), molduras e skins, raridades (comum, rara, épica, lendária), edições do calendário e kits de evento, o tema retrô Stock Car anos 90 / VHS, carros e pinturas, artes geradas por IA (Gemini ou Figma) e os prompts delas.
---

# Setor: Estúdio de cartas

Como a carta e as skins são, e como as artes são feitas. A economia (quem ganha o quê, pacotes, chances) é do setor Economia do jogo.

## O que ler

- `conhecimento.md`: o que vale hoje na carta, nos tiers, nas cores dos pilotos e nos carros.
- `decisoes.md` e `recusados.md`: leia antes de propor arte ou moldura. A carta genérica do Gemini já foi recusada.
- `referencias.md`: o print do Cancha Club e o que aproveitar dele.
- Planos: `docs/plano-cartas-e-garagem.md` (cores e acabamento por tier) e `docs/plano-gamificacao.md` (edições, raridades, kits).
- Código: `components/seller-card.tsx`, `components/mini-card.tsx`, `components/car-art.tsx`, `components/livery.ts`, `components/tier-badge.tsx`, classes `card-*` em `app/globals.css`.

## Skills externas e subagentes deste setor

`frontend-design` (direção visual). Para trabalho pesado de montagem, o subagente `montagem-cartas`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **A IA gera só a arte:** moldura, textura, carro. Sem texto e com o miolo vazio. Nome, nota, número, tier e foto são escritos pelo código.
- **Uma carta perfeita antes de replicar:** a do dono primeiro, até ele aprovar a prévia.
- **Prompt-base fixo por edição:** mesmo ângulo, mesma luz, mesmo fundo; só muda o material e o elemento.
- **Nada de marca, logo ou nome de montadora, equipe ou piloto reais** nas artes.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
