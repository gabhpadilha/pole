---
name: setor-corrida
description: Setor Corrida do Pole. Use para o GP do mês, a nota do mês e a nota geral, as regras da nota (meta 70, recorde 100, pilares e pesos), o que o gerente muda em Regras, tiers (Rua, Pista, Elite), o tabuleiro e a classificação, desempate, encerramento do GP e revelação do pódio, troféus e insígnias, recordes da loja, histórico dos GPs, e o lançamento e a importação de vendas.
---

# Setor: Corrida

As regras do jogo de verdade: como a venda vira nota, a nota vira posição e a posição vira pódio. O que se ganha com isso (fichas, pacotes) é da Economia do jogo.

## O que ler

- `conhecimento.md`: a conta da nota, os pesos, os tiers, o GP e o encerramento.
- `decisoes.md` e `recusados.md`: a corrida por pontos e as três classificações já foram descartadas.
- Detalhes da conversa com o sócio: `docs/criterios-novos.md`.
- Código: `lib/score.ts`, `lib/default-settings.ts`, `lib/standings.ts`, `lib/trophies.ts`, `lib/badges.ts`, `lib/data.ts`, `app/gp/`, `app/historico/`, `app/gestao/`, `app/nova-venda/`, `app/importar/`, `app/regras/`.

## Skills externas e subagentes deste setor

nenhuma por enquanto.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **A nota do mês decide o pódio.** Uma classificação só, pela nota, com uma casa decimal. Empate: quem vendeu mais carros.
- **A regra da escola vale para tudo:** bater a meta vale 70; chegar ao recorde da loja vale 100.
- **Carro é o maior peso, sempre.** Os pesos somam 100% e o gerente muda em Regras.
- **Mudar a conta da nota é arriscado:** proponha e espere o ok. Subagente em `opus` (skill `escolher-modelo`).

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
