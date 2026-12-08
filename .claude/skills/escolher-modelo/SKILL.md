---
name: escolher-modelo
description: Escolher o modelo de cada subagente antes de chamá-lo (Haiku, Sonnet ou Opus), para gastar menos tokens sem perder qualidade. Use sempre que a Direção for chamar um subagente (Agent), mandar trabalho para outra sessão, ou quando o dono perguntar qual modelo usar numa tarefa.
---

# Escolher o modelo do subagente

O dono do app pediu, em 2026-12-08, que a conversa principal orquestre e mande as tarefas menores para subagentes, para economizar tokens. Modelo mais forte custa mais e demora mais. O certo é escolher **o mais simples que faz o trabalho bem**. Ao chamar `Agent`, passe sempre o `model` desta tabela: o dono autorizou, e esta skill é a instrução explícita para isso.

| Modelo | Quando | Exemplos do Pole |
|---|---|---|
| `haiku` | Trabalho mecânico, com resposta fácil de conferir e sem decisão | achar arquivos e trechos (Explore), listar o que usa uma função, ler e resumir arquivos, rodar type-check, lint e build e relatar, tirar prints das telas, trocar um texto já decidido em vários arquivos |
| `sonnet` | O dia a dia: seguir um padrão que já existe, com algum julgamento | implementar tela ou ajuste seguindo o setor, pesquisa na web com fontes, montar carta pelas receitas, escrever o conhecimento de um setor, faxina dos setores, revisão do dia, revisão de código comum |
| `opus` | Errar custa caro ou exige raciocínio longo | banco, login e segurança, mudança na conta da nota ou nos pesos, economia do jogo (fichas, chances, preços), bug difícil ou que já falhou uma vez, plano de função que mexe em vários setores |

## Regras

1. **Na dúvida, comece pelo mais simples** quando o resultado for fácil de conferir, porque a Direção confere antes de mostrar ao dono. Quando não for fácil de conferir (segurança, banco, contas), use o mais forte.
2. **Se falhou, suba um degrau.** Se o subagente voltou errado ou incompleto, refaça com o modelo seguinte e diga isso no resumo ao dono. Se o mesmo tipo de tarefa falhar duas vezes num modelo, registre aqui na tabela, com data.
3. **Os subagentes de `.claude/agents/` já têm modelo fixo** no próprio arquivo (`model:`). Só passe outro se a tarefa fugir do padrão deles.
4. **Divida o trabalho grande em pedaços.** A parte de raciocínio, que decide o que fazer, vai em `opus` ou `sonnet`. As partes mecânicas, que aplicam, vão em `haiku`.
5. **Peça só o resumo de volta.** O subagente devolve o resultado em poucas linhas, não o arquivo inteiro. É isso que economiza tokens na conversa principal.
6. **Mande o pedido completo.** O subagente não vê esta conversa: passe os caminhos, as decisões e o formato da resposta (skill `organizar-pedido`).
7. **A Direção não troca o próprio modelo.** A conversa principal usa o modelo que o dono escolheu no app. Sugestão ao dono: Sonnet no dia a dia, Opus para planejar algo grande ou mexer na economia, no banco ou no login.

## Ao terminar

No resumo ao dono, diga em uma linha qual modelo cada subagente usou. Por exemplo: "prints em Haiku, implementação em Sonnet".
