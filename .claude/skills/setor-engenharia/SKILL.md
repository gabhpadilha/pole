---
name: setor-engenharia
description: Setor Engenharia do Pole. Use para Next.js 16 (Cache Components, rotas, redirects, tipos de rota), a troca dos dados fictícios por banco (Supabase), login, deploy na Vercel, tarefas agendadas (missões de segunda, encerramento do GP), segurança, desempenho, o recorte da foto e as cotas e custos dos serviços.
---

# Setor: Engenharia

Como o app é construído, onde os dados moram e o que o mantém no ar.

## O que ler

- `conhecimento.md`: stack, estrutura, o que fica salvo no aparelho, o recorte da foto e o que falta para sair do protótipo.
- `decisoes.md` e `recusados.md`.
- `AGENTS.md` e a documentação do Next instalada em `node_modules/next/dist/docs/` antes de escrever código Next.
- Código: `next.config.ts`, `lib/data.ts`, `lib/storage-keys.ts`, `hooks/use-local-value.ts`, `lib/current-seller.ts`, `app/eu/_actions/segment-photo.ts`, `lib/photo/`, `.claude/hooks/check.sh`.

## Skills externas e subagentes deste setor

nenhuma por enquanto. Auditoria: subagente `auditoria-engenharia` (em `opus`). Fornecedores e cotas: subagente `pesquisa`.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o que vale hoje, conferido no código.
- `decisoes.md`: decisões com data, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **Banco, login e segurança: subagente em `opus`** (skill `escolher-modelo`), e nada vai para produção sem o ok do dono.
- **Chave secreta só no servidor.** Nunca imprimir nem pedir a chave no chat.
- **Componente que lê cookie ou params fica atrás de `<Suspense>`** (Cache Components ligado).
- **Sem PostCSS e sem `--webpack`:** o Tailwind entra pelo loader do Turbopack.

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
