# Fichas e Box feitos; próximo: cartas no tema retrô · 2026-12-08
Branch: `claude/anti-gravity-gemini-bd8v8g`, à frente da `main` e sem merge: o merge é da Direção, com o ok do dono.
Setor(es): Estúdio de cartas (próximo); Economia e Interface (feito).

## Decidido (e por quê)
- **Tema:** Stock Car retrô anos 90 / VHS (2026-12-07). As cartas do Gemini foram recusadas: o dono achou "genérico, qualidade péssima".
- **Plano de gamificação "que roda sozinha" aprovado:** `docs/plano-gamificacao.md`. O gerente administra a loja, e o dono só faz design, em lote e com antecedência.
- **Box com a cara da Loja do Cancha.** Das mecânicas, só o **Vácuo** (a Garra do Cancha com outro nome): a cada 10 pacotes abertos, um Pacote Lendário.
  - Sem chance na tela de abrir, porque os pacotes têm raridade garantida.
  - Cores do Pole.
  - Sem Mercado, sem bônus diário e sem pacotes de vários preços.
- **Organização em setores** (`CLAUDE.md`): Direção, skills por setor e subagentes. O Cancha (`gabhpadilha/peladApp`) é **só leitura**.

## Feito
- Limpeza da navegação: 5 abas (Início, Corrida, Box, Garagem, Eu) e a página `/como-funciona`.
- **Motor:** `lib/economy.ts` (fichas, missões da semana, pacotes, Vácuo) e `lib/skins.ts` (24 molduras comuns e 12 edições, uma por mês, cada uma com 2 raras, 1 épica e 1 lendária). Tudo salvo no aparelho em `pole:economia:<id>`.
- **Box** (`app/box/`): pílula de fichas, Vácuo, Meus pacotes, Pacotes do mês, animação de abrir o pacote copiada do Cancha e missões.
- **Molduras:** seção na Garagem (`#molduras`) e a carta com moldura no perfil.
- Type-check, lint e build passam. O dono aprovou o Box ("ficou bom").

## Falta (em ordem)
1. **Design das cartas e molduras no tema retrô.** As molduras, as capas dos pacotes e o verso da carta de hoje são provisórios, feitos em código. As artes entram no lugar, com os mesmos ids (`lib/skins.ts`).
   - Comece carregando o `setor-cartas`.
   - Use a carta atual: `components/seller-card.tsx`.
2. **Não testado:** "Abrir todos" em sequência, "Abrir por 100" e a versão com animação reduzida.
3. Decisões pendentes do dono (abaixo).

## Arquivos que importam
- Economia e skins:
  - `lib/economy.ts`, `lib/skins.ts`, `hooks/use-economy.ts`.
  - `components/card-frame.tsx`, `pack-cover.tsx`, `card-back.tsx`, `pack-stage.tsx`, `pack-opener.tsx`.
- Box: `app/box/`.
- Decisões:
  - `.claude/skills/setor-economia/decisoes.md`;
  - `.claude/skills/setor-interface/decisoes.md`.
- Referência do Cancha, só leitura (clone em `/home/user/gabhpadilha/peladapp`):
  - `app/loja/`;
  - `components/pack-*.tsx`, `card-back.tsx`, `cancha-card.tsx`.

## Tentado e não deu certo (e por quê)
- **Servidor velho:** um `next-server` antigo continuava rodando e servia páginas velhas. Antes de subir de novo, rode `pkill -f next-server`.
- **Prints no repositório:** foram parar no repositório por engano. Agora vão só para o scratchpad.
- **Playwright:** o que funcionou foi o do scratchpad, apontando para `/usr/bin/google-chrome`. O scratchpad some numa sessão nova; lá, use o Playwright pré-instalado.

## Esperando o dono
- Prints de cartas do Cancha de que ele gosta e referências de Stock Car e VHS dos anos 90.
- Como gerar as artes: a Direção escreve os prompts e ele gera no Gemini, **ou** a Direção monta no Figma.
- Objetivo 2 do tier Elite: nota 80 em **2** GPs (código) ou em **3** GPs (`docs/plano-cartas-e-garagem.md`)?
- Encalhado: entra na nota ou fica só como bônus de +10 fichas? Para isso, falta o campo "data de entrada no estoque" no lançamento da venda.
