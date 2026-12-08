---
name: passagem
description: Escrever a passagem de uma sessão para outra (handoff) quando a conversa ficou longa, o assunto mudou, o agente começou a esquecer ou repetir coisas, ou o dono pedir "continua numa sessão nova". Também para ler a passagem no começo de uma sessão que continua um trabalho.
---

# Passagem de sessão

Sessão longa piora as respostas, porque instruções velhas, becos sem saída e saída de ferramenta se acumulam. A saída é abrir uma sessão nova mais cedo, e isso só funciona se a nova souber onde a outra parou.

## Escrever

Salve em `docs/agentes/passagens/AAAA-MM-DD-<assunto>.md` e faça commit. As sessões do Pole costumam rodar na nuvem, num contêiner que é apagado depois. Por isso a passagem vai para o Git, e não para uma pasta da máquina. No máximo uma página:

```
# <assunto> · AAAA-MM-DD
Branch: ...   Setor(es): ...
## Decidido (e por quê)
## Feito
## Falta (em ordem)
## Arquivos que importam
## Tentado e não deu certo (e por quê)
## Esperando o dono
```

- Decisão do dono que deve durar vai também para o `decisoes.md` do setor. A passagem é só para a próxima sessão.
- Diga ao dono o caminho do arquivo e a frase para abrir a sessão nova: "Leia a passagem <caminho> e continue".

## Ler

No começo da sessão nova:
1. Leia a passagem e o `SKILL.md` dos setores dela.
2. Confira o estado com `git log` e `git status` antes de seguir. Se algo não bate com a passagem, pergunte.
3. Quando o trabalho terminar, apague a passagem num commit.
