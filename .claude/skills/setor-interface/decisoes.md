# Decisões · Interface

A mais nova em cima. Formato: `### 2026-12-10 · Estatísticas do chefe de equipe
- **Decisão:** `/chefe` vira as estatísticas da equipe, no formato da página do vendedor: a carta e os números no topo; embaixo, o GP de agora da equipe (carros contra a meta da loja, nota da equipe, vendedores na meta, fichas do chefe com o bônus garantido), o gráfico da nota da equipe GP a GP, a tabela GP a GP (nota, carros/meta, na meta, fichas) e os totais da loja. No card do Início, o botão "Carta" vira "Estatísticas".
- **Motivo:** escolheu "Estatísticas do chefe" (e não um painel comparando os vendedores); aprovou a prévia: "Aprovado, pode juntar na main".
- **O que mudou:** `app/chefe/page.tsx`, `lib/team.ts` (`teamSeries`, `teamTotals`), peças comuns em `components/stats/stat-parts.tsx` (o `ScoreChart` aceita título e ponto sem posição), `app/_components/team-card-summary.tsx`.

### 2026-12-09 · "Minha carta" do chefe de equipe
- **Decisão:** o gerente que não corre ganha a página `/chefe`: a carta grande com o carro na pista (segue a Garagem), nome, "Chefe de equipe" com o tier, o carro na pista, as caixas Nota (média da equipe), Pilotos, Fichas e Carros, e os botões "Trocar de carro" (Garagem) e "Abrir pacotes" (Box). Abre tocando na carta do card do Início ou no botão novo "Carta" (ao lado de Box e Gestão). Quem não é chefe volta para o Início.
- **Motivo:** "uma visualização da carta dele, do carro tbm, já que ele pode comprar skin na box". Aprovou a prévia: "Aprovado".
- **O que mudou:** `app/chefe/page.tsx`; `app/_components/team-card-summary.tsx` (carta vira link e botão "Carta").
- **Correção no mesmo dia:** o card do chefe no Início só aparecia com vendedores cadastrados, e a loja do Paulo Henrique ainda não tem nenhum ("continua sem aparecer nada na home"). Agora aparece sempre; sem vendedores, o atalho "Cadastre a sua equipe" fica em cima dele no lugar da corrida da equipe (`app/page.tsx`).

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-09 · Rebranding da interface para a marca "Grade de largada"
- **Decisão:** a interface segue a direção A do manual de marca: fundo preto puro, painéis `#121214`/`#1C1C1E`, texto de apoio `#8E8E93`, vermelho `#E10600`; títulos e números em Archivo larga e reta (`race`), corpo em Archivo; o quadriculado (`checker`) substitui a zebra no topo dos cartões de destaque; cantos um pouco mais retos (16 e 10 px). Logo POLE em SVG no topo, na barra lateral, no pôster do pódio e na tela de entrar. Ícone do app, favicon e ícone da Apple novos.
- **O que fica como estava:** o que é do evento Temporada 90 usa `race-retro` (Anybody itálica) e a `zebra`: carta retrô, pacote, verso da carta, banner do evento e o Estúdio.
- **Motivo:** escolheu a direção A no manual ("A.").
- **O que mudou:** `app/globals.css`, `app/layout.tsx`, `components/brand/pole-logo.tsx`, `components/app-header.tsx`, `components/bottom-nav.tsx`, `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico` e as telas com faixa no topo.

### 2026-12-10 · Banner do evento no slider do Início com arte do Gemini
- **Decisão:** o 1º slide das novidades é o banner do evento: a arte do Gemini das 3 lendárias numa maquete de pista molhada à noite ocupa o slide inteiro; por cima, "Evento do mês", o título "Temporada 90" com o "90" cromado e o borrão vermelho e azul de VHS, uma frase curta e o botão vermelho "Abrir pacotes no Box". Substitui a arte provisória da campanha (3 carros sobre asfalto).
- **Motivo:** o slide antigo "não está bom". Recusadas no caminho: carros recortados sobre a foto de pista ("uma coisa não tá condizendo com a outra") e numa vitrine desenhada em CSS ("parece só uma colagem de imagens"). O dono sugeriu gerar no Gemini; aprovou: "aprovado, joga na main".
- **O que mudou:** novo `app/_components/event-banner.tsx`; `news-slider.tsx` perdeu o `SeasonStage`; arte em `public/eventos/t90/banner-lendarias.webp` (original em `docs/eventos/t90/`). Para o próximo evento: gerar a cena inteira com os carros no Gemini, nunca colar carros recortados sobre fundo.

### 2026-12-10 · Início e carta do chefe de equipe
- **Decisão:** para o gerente que não corre, o Início mostra "Sua equipe" (carros da loja contra a soma das metas, barra, fichas do GP e os bônus do fim do GP) e a carta dele com a nota da equipe (média das notas de todos os vendedores), sem número de corrida, com Pilotos, Fichas, Carros e atalhos Box e Gestão. Box, Garagem e foto no Eu funcionam para ele. No modo demonstração, "Paulo Mendes · Gerente · chefe de equipe" no "Quem é você?".
- **Motivo:** aprovou a prévia: "Aprovado".
- **O que mudou:** `app/_components/team-race.tsx`, `team-card-summary.tsx`, `app/page.tsx`, `lib/store.ts` (`Me.chief`), `lib/current-seller.ts` (`getCardOwner`), Box, Garagem, Eu; a carta esconde o número quando é 0.

### 2026-12-10 · Foto do piloto igual ao Cancha
- **Decisão:** em Eu → "Sua foto", o fundo sai sempre, a prévia é a carta de verdade e o botão é "Usar foto"; saiu a opção "Tirar o fundo da foto" e salvar com fundo. Enquadramento ajustado para a carta do Pole.
- **Motivo:** o recorte do Cancha é o padrão que o dono quer; aprovou a prévia: "Pode sim".
- **O que mudou:** `components/profile/photo-picker.tsx`, `app/eu/page.tsx`, `lib/photo/cutout.ts`.

### 2026-12-10 · Sala de troféus no formato da Coleção do Cancha
- **Decisão:** `/vendedores/[id]/trofeus` com abas Estatísticas | Troféus (as duas páginas), resumo com o total e a contagem por tipo (só os tipos ganhos), último troféu em destaque, galeria com filtros que quebram linha, troféus por GP (os 2 mais novos abertos), 3 por linha e painel de detalhes ao tocar. Sem pôr na carta, sem compartilhar. Emblemas em SVG até a arte do Gemini.
- **Motivo:** "Se inspire na galeria de insígnias do cancha para fazer a sala de troféus"; aprovou a prévia: "Aprovado, pode juntar na main com o CON".
- **O que mudou:** `app/vendedores/[id]/trofeus/`, `components/stats/profile-tabs.tsx`, `lib/trophy-labels.ts`; o atalho Troféus do Início abre a sala.

### 2026-12-10 · Eu só com configuração
- **Decisão:** o Eu tem topo (foto ou iniciais, nome, número), "Sua foto", "Conta" (você entra como…, trocar senha, sair; no modo demonstração, trocar de piloto) e "Atalhos" (Minhas estatísticas, Como funciona, Gestão no celular). Sem carta nem números. O gerente que não corre vê o mesmo, sem a foto; uma experiência própria para ele vem depois das tarefas da lista.
- **Motivo:** "a parte do eu vai ficar só para a parte de gerenciamento… é mais de configuração"; aprovou a prévia: "Aprovo, pro gerente vamos criar alguma coisa específica após terminarmos essas features".
- **O que mudou:** `app/eu/page.tsx`; apagado `components/profile/profile-view.tsx`.

### 2026-12-10 · Página de Estatísticas do piloto
- **Decisão:** `/vendedores/[id]` vira Estatísticas: carta grande (foto, skin, carro), nome, número, tier e nota geral/vitórias/pódios/carros; o GP de agora (posição, nota do mês, cada estatística numa barra até o recorde com risco na meta, frase do que falta e o peso); gráfico de barras da nota do mês GP a GP com a linha da meta; comparação com a média da loja; carreira (carros, R$ em acessórios, % financiados, % com acessório, melhores meses, retorno do F&I); "Como sai a nota" e GP a GP. "Cartas de cada GP" saiu (proposta: ir para a Sala de troféus).
- **Motivo:** "tela de estatísticas bem gerencial mesmo, detalhada… pro gerente ver como que tá o desempenho de cada vendedor"; aprovou a prévia: "Aprovado".
- **O que mudou:** `components/stats/stats-view.tsx`, `lib/seller-stats.ts`, `app/vendedores/[id]/page.tsx`. O Eu segue com o `ProfileView` até a tarefa 7.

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
