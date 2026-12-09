# Conhecimento · Interface

O que vale hoje, conferido no código em 2026-12-08. Decisões com data ficam em `decisoes.md`.

## Navegação (`components/bottom-nav.tsx`)
- 4 abas: Início (`/`) · Corrida (`/gp`) · Garagem (`/garagem`) · Eu (`/eu`). Barra de baixo no celular (`lg:hidden`), barra lateral de 15rem no PC (`SideNav`).
- Corrida também acende em `/historico` e `/vendedores`; Eu acende em `/como-funciona` e nas telas de Gestão (no PC, a Gestão acende no seu item e o Eu não).
- Gestão fora das abas: no celular abre pelo Eu (link `lg:hidden`); no PC fica no pé da barra lateral. Hoje qualquer um vê (no app, só o gerente).

## Telas das abas
- **Início** (formato do Cancha Club desde 2026-12-10): "Fala, <nome>" (ou "Bem-vindo"), modal de conquista de carro novo, sua posição (P, nota do mês, distância para quem está perto), **Minha carta** (`app/_components/my-card-summary.tsx`: a carta com carro e skin ativos, nota geral, tier, Vitórias/Pódios/Carros, atalhos Estatísticas e Troféus (a Sala de troféus, `/vendedores/[id]/trofeus`), e **Missões da semana** no pé, `mission-list.tsx`, abre e fecha), **slider de novidades** (`news-slider.tsx` + `news-carousel.tsx`: banner do evento com a arte do Gemini em `event-banner.tsx`, pódio do último GP, recorde da loja) e "Na frente" (3 primeiros + sua linha). Sem cookie: card "Quem é você?". O botão de pôr foto fica só no Eu.
- **Corrida**: tabuleiro, classificação, destaques, GPs anteriores (ver `setor-corrida`).
- **Garagem**: carro na pista, carros por tier (tem / faltam, objetivo e progresso); toque escolhe o carro. Sem cookie: pede "Quem é você?".
- **Eu** (só configuração, desde 2026-12-10): topo com foto ou iniciais, "Sua foto" (`PhotoPicker`), "Conta" (`AccountActions`; demo: trocar de piloto) e "Atalhos" (Minhas estatísticas, Como funciona, Gestão no celular).

## Estatísticas do piloto (`components/stats/stats-view.tsx`)
- Em `/vendedores/[id]` fica a página de **Estatísticas** (`components/stats/stats-view.tsx`, desde 2026-12-10): carta grande, GP de agora contra meta e recorde, gráfico da nota GP a GP, média da loja, carreira, "Como sai a nota" e GP a GP. Uma coluna, sem abas.
- No PC: 2 colunas (carta fixa 5/12, resto 7/12).

## Como funciona (`/como-funciona`)
- Regras num lugar só: GP, nota do mês (pesos dos pilares), carta, tiers, garagem. Os pesos e tiers saem dos padrões e de `TIERS`; título e texto estão na própria página.

## Rotas antigas (`next.config.ts`, redirect temporário)
- `/pilotos` → `/gp`; `/objetivos` → `/garagem`; `/vendedores/:id/garagem` → `/vendedores/:id`.

## Layout
- `app/layout.tsx`: coluna de no máx. `max-w-md` no celular; no PC (`lg`), barra lateral + `main` até `max-w-6xl`. Cabeçalho (`AppHeader`) só no celular. Conteúdo com `pb-28` por causa da barra de baixo.
- Telas largas usam grid de 12 colunas (`lg:grid-cols-12`; Início 7/5, Corrida 7/5, perfil 5/7). Gestão: 1 coluna, 2 no PC.
- Next 16 com `cacheComponents` e `partialPrefetching`; telas que leem cookie usam `Suspense` com esqueleto.

## Design tokens e fontes
- Marca "Grade de largada" (2026-12-09) em `app/globals.css` (`@theme`): `night` #000000, `surface-1` #121214, `surface-2` #1c1c1e, `line` #2c2c30, `ink` #ffffff, `muted` #8e8e93, `kerb-red` #e10600, `gold`, `silver`, `bronze`, `gain` #34c759, `danger` #ff8a80. Raios 8 e 16 px; cantos `chamfer` (16) e `chamfer-sm` (10).
- Utilitários: `race` (Archivo larga), `race-retro` (Anybody itálica, só Temporada 90), `checker` (faixa quadriculada dos destaques), `zebra` (só peças retrô), `card-face` por tier, `floodlight` (fundo preto com luz fraca no topo).
- Fontes (`next/font/google`): Archivo (marca: `race` e texto, eixo de largura), Anybody (`race-retro`), Yellowtail (assinatura da carta).
- Logo: `components/brand/pole-logo.tsx`; ícones em `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`. Manual: `docs/marca/manual-de-marca.html`.
- Toque afunda (`scale 0.97`); respeita `prefers-reduced-motion`; `themeColor` #0c0d10.

## Foto da carta (`components/profile/photo-picker.tsx`)
- Igual ao Cancha (desde 2026-12-10): escolhe a imagem, o fundo sai sozinho (recorte em `setor-engenharia`) e a prévia aparece já dentro da carta, com "Cancelar" e "Usar foto". Não existe opção de usar a original. Se tudo falhar: "Não deu para tirar o fundo agora. Confira a conexão e tente de novo." Enquadramento para a carta do Pole (rosto no centro, do peito para cima) em `lib/photo/cutout.ts`.
- Guarda WebP/PNG (ou JPEG) de até 900 px de altura; envia até 1200 px. Botão da lixeira ("Tirar a foto") remove.

## Quem é você e o que fica no aparelho
- Cookie `pole_eu` (`lib/me.ts`), 1 ano, httpOnly, escolhido em `/eu`; "trocar de piloto" apaga. Lido por `getMe()`.
- localStorage (`lib/storage-keys.ts`): `pole:regras`, `pole:foto:<id>`, `pole:carro:<id>`, `pole:vistos:<id>`, `pole:gp-encerrado:<mês>`, `pole:cor:<id>`.

## Pendências
- Gestão aparece para todos (falta login/gerente). Equipe: "Cadastrar vendedor" desligado, depende do banco.
- Código x docs: README diz Início mostra "os 3 primeiros" (confere) e "Eu" tem "último GP"; o perfil atual não tem bloco de último GP separado (só a tabela GP a GP e as cartas).
- Artes de carta, carros e troféus virão do Gemini (README).
