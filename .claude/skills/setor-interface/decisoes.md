# Decisões · Interface

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-10 · Início no formato do Cancha Club
- **Decisão:** o Início fica: status da corrida (mantido) → card "Minha carta" (carta com a skin, números, atalhos Estatísticas e Troféus, missões da semana no pé) → slider de novidades (campanha do mês, pódio do último GP, recorde da loja) → "Na frente". As missões saem do Box. A lista antiga de Novidades sai. O botão "Pôr sua foto na carta" não fica no Início, só no Eu. A arte da campanha (3 carros da Temporada 90) é provisória: troca por uma arte nova com os carros lendários quando estiverem prontos.
- **Motivo:** "estrutura a home igual é feita no Cancha"; "aquele quadradinho ali do status da corrida… pode manter"; "ao invés de ficar uma página só para objetivo, pode ficar ali também os objetivos"; "a parte do pôr sua foto na carta, deixa pra ficar lá no eu"; "a arte… a gente vai fazer com os carros lendários… deixa esse provisório por enquanto".
- **O que mudou:** `app/page.tsx`; novos `app/_components/my-card-summary.tsx`, `mission-list.tsx` (veio do Box), `news-slider.tsx`, `news-carousel.tsx`; `loadMissions` em `lib/economy-server.ts`; o Box perdeu as missões.

### 2026-12-09 · Eu separado em páginas; atalhos no card "Minha carta" do Início
- **Decisão:** o Eu vira só configuração (foto, senha, conta). Estatísticas (a carta com foto, números e carro, mais o detalhe) e Sala de troféus viram páginas próprias. Para não crescer a barra de baixo, o Início ganha o card "Minha carta", como o `MyCardSummary` do Cancha, com os atalhos Estatísticas e Troféus. A barra segue com 5 abas. Pela classificação dá para abrir as estatísticas e os troféus de um colega.
- **Motivo:** "tá tudo misturado ali, tá muito feio"; "pra gente dar um capricho a mais em cada parte"; "a gente poderia usar essa mesma solução, porque daí economizaria espaço ali na navbar".
- **O que mudou:** ainda nada no código (tarefa 7 em `docs/tarefas.md`).

### 2026-12-08 · O carro é a estrela, evento mensal, garagem com modal e galeria de troféus
- **Padrão base aprovado:** a carta "Largada" com o hatch ("gostei do padrão").
- **O carro é o principal:** cada evento traz carros com uma plotagem nova e acabamento premium. A carta é bem acabada, mas nasce do carro e tem que combinar com ele.
- **Eventos mensais**, como no Cancha, com menos skins.
- **Garagem:**
  - mostra os carros que o piloto ganhou nos pacotes;
  - tocar no carro abre um modal com a carta e o carro (a `CarCard`);
  - ativar o carro troca a carta junto.
- **Galeria:** passa a ser só dos troféus. Cada evento tem um troféu, feito no Gemini.
- **Processo escrito como skill:** `.claude/skills/linha-de-montagem/SKILL.md`.
- **Motivo, nas palavras do dono:** "vou querer dar ênfase mais no carro do que na carta"; "fica uma coisa atrelada à outra"; "acaba sendo mais organizado fazer mensalmente mesmo os eventos".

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
