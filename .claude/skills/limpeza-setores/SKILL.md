---
name: limpeza-setores
description: Faxina da memória do projeto. Use quando o dono pedir "faxina", "limpeza dos setores", "revisar a memória", uma vez por semana, ou quando um agente achar dois arquivos que se contradizem.
---

# Limpeza dos setores

Fatos envelhecem e arquivos passam a discordar. O agente lê esses arquivos em todo trabalho, e arquivo velho ou longo demais faz ele errar ou deixar passar o que importa. A leitura pode ir para um subagente em `sonnet` (skill `escolher-modelo`), que devolve só a lista.

## O que ler

- `CLAUDE.md`, `README.md` e `.claude/rules/*.md`.
- `.claude/skills/setor-*/`: todos os arquivos.
- `.claude/agents/*.md`.
- `docs/*.md`: os planos, que costumam ficar velhos quando a decisão muda.
- A memória do Claude Code na nuvem: ferramentas `memory_list` e `memory_read`, quando existirem na sessão.

## O que procurar

1. **Velho:** fato que o código já desmente. Confira com grep antes de acusar: nome de arquivo, função, rota.
2. **Contradição:** dois arquivos dizendo coisas diferentes. Por exemplo, o `conhecimento.md` contra um `decisoes.md` mais novo, ou o setor contra o `CLAUDE.md`, ou um plano em `docs/` contra o setor.
3. **Duplicado:** a mesma regra em dois lugares. Ela fica num só, e o outro aponta para ele.
4. **Comprido:** arquivo com mais de uma página (cerca de 80 linhas). Proponha dividir por subassunto (ex.: `conhecimento-nota.md`) e mover o histórico ("antes era...") para o `decisoes.md`.
5. **Faltando:** setor sem `conhecimento.md`, ou decisão citada sem registro.

## Como entregar

- **Uma lista, por arquivo:** o problema, a prova (trecho e `arquivo:linha`) e a mudança proposta.
- **Não mude nada antes do ok do dono,** item por item. Nunca apague decisão: o que mudou vira registro novo, com data.
- **Depois do ok:** aplique, registre no `decisoes.md` do setor ("faxina de AAAA-MM-DD: o que mudou"), faça commit na branch e suba.
