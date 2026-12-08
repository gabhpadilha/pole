---
name: organizar-pedido
description: Transformar um pedido solto do dono do app (áudio transcrito, várias ideias juntas, "quero algo tipo...") num pedido claro antes de começar. Use quando o pedido for grande, vago, tocar mais de um setor, ou for mandado para outra sessão ou subagente.
---

# Organizar o pedido

Pedido de uma linha dá resultado mediano, porque falta contexto, não modelo. O dono costuma mandar áudio transcrito com várias ideias juntas. Antes de trabalho grande, monte o pedido neste formato e mostre ao dono:

```
Objetivo: o que ele quer e por que importa (nas palavras dele)
Setor: quais setores (e skills) carregar
Contexto: o que já existe, arquivos e decisões a ler primeiro
Pronto é: o resultado exato (tela, arquivo, arte), formato e tamanho
Evitar: o que já foi recusado (recusados.md do setor) e o que ele disse que não quer
Como conferir: como testar antes de mostrar (type-check, lint, build, print no celular)
```

## Passos

1. **Veja o que já foi tentado.** Leia o `SKILL.md` do setor e procure no `recusados.md` e no `decisoes.md` o que já foi feito sobre o assunto. O que já foi recusado vai em **Evitar**, para não oferecer de novo uma ideia que ele rejeitou.
2. **Preencha sem inventar.** Use o que ele disse. O que faltar vira pergunta.
3. **Pergunte antes de começar.** Faça até 5 perguntas, só as que mudam o resultado, de preferência com `AskUserQuestion`. É antes de começar que o buraco sai barato.
4. **Pedido grande: dê a sua opinião.** Depois do ok, diga o que faria diferente se o projeto fosse seu e o que ele pode estar esquecendo. Discordar de propósito vale mais que concordar.
5. **Pedido para outra sessão ou subagente: mande o pedido completo,** não um resumo. Teste: alguém sem nada desta conversa faria o trabalho só com ele?

## Quando o resultado errar

Corrija o pedido e o arquivo do setor que faltou, não só o resultado. O pedido melhorado fica para a próxima vez.
