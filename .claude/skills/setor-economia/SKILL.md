---
name: setor-economia
description: Setor Economia do jogo do Pole. Use para fichas (a moeda), missões da semana, pacotes e o Box, chances de cada raridade, item repetido, prêmios do pódio do GP, a garagem e a coleção, os objetivos e carros de hoje, e o princípio de o jogo rodar sozinho sem o dono lançar evento.
---

# Setor: Economia do jogo

Tudo o que se ganha, se gasta ou se coleciona. O visual das skins e das edições é do Estúdio de cartas; a nota e o pódio são da Corrida.

## O que ler

- `conhecimento.md`: o que existe hoje (garagem, objetivos, carro de largada, insígnias) e o plano aprovado.
- O plano inteiro, com os números: `docs/plano-gamificacao.md`.
- `decisoes.md` e `recusados.md`.
- Código: `lib/garage.ts`, `hooks/use-garage.ts`, `app/garagem/`, `lib/badges.ts`, `components/profile/conquest-modal.tsx`.

## Skills externas e subagentes deste setor

nenhuma por enquanto. Para o Cancha Club, use como referência só de leitura `.claude/skills/setor-economia/` do repositório `gabhpadilha/peladApp` (sistema parecido: CanchaCoins, pacotes, Garra).

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **O jogo roda sozinho.** O motor (fichas, missões, GP, pacotes) não pode depender do dono lançar nada.
- **Status não se compra; coleção se ganha com esforço.** Nota, tier, pódio e troféus mostram quem vende. Skins são coleção.
- **Sem dinheiro de verdade.** Tudo sai das vendas.
- **Fichas puxam para o mesmo lado da nota.** Os bônus seguem o que a loja quer: acessório, F&I, encalhado.
- **Economia muda com o dono.** Proponha os números e espere o ok. Subagente em `opus` (skill `escolher-modelo`).

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
