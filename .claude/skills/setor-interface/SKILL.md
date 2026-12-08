---
name: setor-interface
description: Setor Interface do Pole. Use para telas e navegação (barra de 5 abas Início, Corrida, Box, Garagem, Eu; barra lateral no PC), o perfil do piloto, a página Como funciona, a Gestão, o design system (cores, fontes, tokens), foto do piloto, estados vazios e de erro, acessibilidade, layout do PC e a revisão geral de UI/UX e textos.
---

# Setor: Interface

Como as telas são e se comportam. A base que vale para toda tela está em `.claude/rules/design-system.md`, que carrega sozinho.

## O que ler

- `conhecimento.md`: o que cada tela mostra hoje, a navegação e o que fica salvo no aparelho.
- `decisoes.md` e `recusados.md`: o dono achou a versão anterior confusa, com informação repetida e abas dentro de abas.
- `.claude/rules/design-system.md`: tokens, fontes e regras de toda tela.
- Código: `components/bottom-nav.tsx`, `app/page.tsx`, `app/gp/`, `app/garagem/`, `app/eu/`, `components/profile/`, `app/como-funciona/`, `app/globals.css`, `app/layout.tsx`.

## Skills externas e subagentes deste setor

`frontend-design` (direção visual). Para conferir builds e tirar prints, o subagente `conferencia-tela` (em `haiku`).

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **Mobile-first:** confira sempre no tamanho do celular (390 × 844).
- **Uma coisa em cada lugar:** a carta grande só no perfil; uma classificação só; nada de abas dentro de abas.
- **Telas não explicam regra.** A explicação vai para Como funciona.
- **UI nova ou mudança visual grande:** prévia antes de implementar.
- **Textos sem jargão, em pt-BR,** com a saída sempre à vista.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
