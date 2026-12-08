---
name: setor-negocio
description: Setor Negócio do Pole. Use para quem compra e quem usa o app (concessionária, gerente, vendedores), o sócio, preço e plano, a versão para a montadora (rede Hyundai), a ideia da Academia, marca e nome, LGPD e dados dos vendedores, e o princípio de o app funcionar sem o dono por perto.
---

# Setor: Negócio

Para quem é o Pole, como ele se paga e o que o mantém vivo sem o dono.

## O que ler

- `conhecimento.md`: quem usa, o sócio, as ideias de produto e o princípio de rodar sozinho.
- `decisoes.md` e `recusados.md`.
- Planos: `docs/criterios-novos.md` (conversa com o sócio) e `docs/plano-gamificacao.md`.

## Skills externas e subagentes deste setor

nenhuma por enquanto. Pesquisa de mercado, preço e concorrentes: subagente `pesquisa` (em `sonnet`).

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **O gerente administra a loja; o dono cuida do design.** Nada pode depender do dono no dia a dia.
- **Enxuto:** o dono tem pouco tempo. Prefira o plano menor que funciona sozinho.
- **Dados de vendedores são pessoais:** nada de nome ou venda real em demos, posts ou pesquisas.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
