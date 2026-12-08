---
name: revisao-do-dia
description: Ler as conversas do Claude de um dia e propor melhorias na memória e nas skills do projeto. Use quando o dono pedir "revisão do dia", "o que eu corrigi hoje", "o que dá para virar skill", ou numa rotina agendada à noite.
---

# Revisão do dia

O objetivo é que o dono não precise lembrar de atualizar tudo. O agente acha o que ele corrigiu e propõe; ele só aprova. A leitura vai para um subagente em `sonnet` (skill `escolher-modelo`), que devolve só a lista.

## Onde estão as conversas

- **Na máquina do dono:** `~/.claude/projects/*pole*/*.jsonl`.
- **Numa sessão na nuvem:** só a conversa atual, em `~/.claude/projects/-home-user-pole/`. As outras sessões podem ser lidas com as ferramentas de sessão (`list_sessions` e `list_events`), quando existirem.
- Leia só as mensagens do dono (texto, sem `tool_result`) e as respostas finais. Ignore a saída de ferramenta, que é o grosso do arquivo.

## O que procurar

1. **Correção:** o dono disse que algo estava errado ("não é isso", "de novo", "eu já falei"). Por que o agente errou? Que arquivo teria evitado o erro, se dissesse a coisa certa?
2. **Pedido repetido:** a mesma explicação dada duas vezes, no mesmo dia ou em dias diferentes. Sinal de que falta no setor.
3. **Trabalho repetido à mão:** passos feitos mais de uma vez que podiam virar skill, script ou subagente.
4. **Recusa sem registro:** o dono recusou algo, e isso não está no `recusados.md`.

## Como entregar

- Escreva `docs/agentes/propostas/AAAA-MM-DD.md`. Cada item tem a prova (sessão e frase do dono), o arquivo e a **mudança exata** proposta (texto a acrescentar ou trocar).
- **Não mude os arquivos de verdade.** O dono aprova; só então aplique e registre no `decisoes.md` do setor.
- Sem nada para propor: escreva só "nada a propor", com o número de conversas lidas.
