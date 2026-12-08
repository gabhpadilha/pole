# Decisões · Interface

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-08 · O piloto é reconhecido por foto, número e nome (sem cor)
- **O que mudou:** a cor do piloto saiu de todas as telas. As placas de número (torre, importar, escolher piloto, Equipe, circuito) são brancas com número preto. A Equipe virou só a lista de pilotos (sem trocar cor). A carta usa a cor do tier.
- **Motivo:** o dono achou as cores "algo a mais desnecessário" e um gargalo para as artes dos carros.
- **Código:** `components/tower.tsx`, `app/importar/_components/import-panel.tsx`, `app/eu/_components/driver-picker.tsx`, `components/circuit.tsx`, `app/equipe/`, `.claude/rules/design-system.md`.

### 2026-12-08 · Aba Box (5 abas)
- **O que mudou:** a barra de baixo passa a ter 5 abas: Início, Corrida, Box, Garagem, Eu. O Box é a loja de pacotes (com a cara da Loja do Cancha). A Garagem ganhou a seção Molduras (`#molduras`) e a carta no perfil mostra a moldura escolhida.
- **Motivo:** fichas e pacotes do plano aprovado; o dono pediu a loja "igual é do Cancha".

### 2026-12-07 · Limpeza da navegação
- **O que mudou:**
  - **barra de baixo:** 4 abas com nome sempre escrito (Início, Corrida, Garagem, Eu);
  - **Gestão:** sai da barra; no celular abre pelo Eu, no PC fica no pé da barra lateral;
  - **Início:** sua posição no GP, as novidades e os 3 primeiros;
  - **Corrida:** uma classificação, os destaques do mês e o link para os GPs anteriores;
  - **Garagem:** junta a garagem com os objetivos;
  - **perfil:** uma tela só, sem abas, a mesma para o Eu e para os colegas;
  - **regras:** vão para `/como-funciona`;
  - **rotas antigas:** redirecionam.
- **Motivo:** o dono disse "ainda tá meio confuso, ainda com muita informação; parece que eu tô meio perdido nesse fluxo de informações". Ele pediu para usar as skills de UI e UX "pra deixar o fluxo mais coerente".
- **Código:** commit "Simplify navigation into four tabs and remove repeated information". Saíram a grade Pilotos, o painel Vendas do perfil, o placar de três abas e o slider de novidades.

### 2026-12-07 · Paleta grafite e vermelho, visual de vidro escuro e layout de PC (feito no Antigravity)
- **O que mudou:** paleta "Asfalto", pílulas, barra lateral fixa no PC e grades com várias colunas.
- **O que veio depois:** o dock flutuante, que só mostrava ícones, foi trocado pela barra com nomes na limpeza da navegação.

### 2026-12-05 · Disposição das telas segue a do Cancha Club
- **Situação:** aprovado pelo dono nessa data.
- **O que veio depois:** a limpeza de 2026-12-07 manteve a ideia, com menos repetição.
