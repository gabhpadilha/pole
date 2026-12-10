# Decisões · Corrida

A mais nova em cima. Formato: `### 2026-12-10 · Histórico de vendas: o gerente acha, corrige e apaga
- **Decisão:** nova tela `/vendas` (em Gestão, "Histórico de vendas"): vendas do GP agrupadas por dia, com filtro de GP, vendedor e origem (à mão ou planilha) e busca por carro ou vendedor; cada venda mostra quando e como foi lançada. Tocar numa venda abre `/vendas/[id]` para corrigir ou apagar (com confirmação). Cada importação de planilha aparece como um lote, que dá para ver sozinho ou desfazer inteiro. Venda de GP encerrado só aparece para consulta (o banco já bloqueava a mudança). Gestão ficou em três blocos: Vendas, Fim do mês e A loja.
- **Motivo:** "Coloca a opção de editar e apagar venda pro gerente, além disso organiza a parte da gestão de vendas [...] pra ficar fácil de localizar se precisar".
- **O que mudou:** `lib/sales.ts`, `app/vendas/`, `updateSale`, `deleteSale` e `deleteImport` em `app/gestao/_actions/manager.ts` (a importação agora grava `criado_por`), `SaleForm` com modo de correção, `app/gestao/page.tsx`.

### 2026-12-10 · Nota do chefe de equipe: a loja contra a meta da loja
- **Decisão:** a nota do chefe (carta, CAR/ACE/F&I e a nota da equipe em cada GP) deixa de ser a média das notas dos vendedores e passa a ser a loja inteira contra a meta da loja: carros e R$ em acessórios somados contra a soma das metas dos vendedores; recorde = o melhor mês da loja nos GPs encerrados antes (sem histórico, a soma dos recordes). % financiado, % com acessório e R$ por carro usam o percentual da loja e a meta do vendedor. Mesmos pesos e mesma regra da escola (meta 70, recorde 100); cada GP com a regra do mês dele.
- **Motivo:** "queria que a meta dele fosse a meta de todos os vendedores somadas, que seria tipo a meta da loja"; escolheu a opção 1 para o recorde (o melhor mês da loja).
- **O que mudou:** `lib/team.ts` (`teamSettings`, `teamMonthNumbers`, `teamNumbers` e `teamSeries` com a nota da loja); textos da página do chefe, do card do Início e de Como funciona.

### 2026-12-10 · Metas e recordes são do gerente; F&I fica com o percentual real
- **Decisão:** o app não calcula meta nem recorde pela loja (nada de meta de acessórios automática nem teto no recorde): o gerente ajusta em Regras conforme a loja vende. O percentual de F&I (e o de acessório) fica com o valor real, mesmo com poucos carros: quem financiou todos os carros que vendeu tira 100 nessa estatística.
- **Motivo:** "valor de meta e quantidade de carros… ele mesmo vai ajustar… não cabe a nós calcularmos"; "se o vendedor vender 2 carros e os 2 tiverem financiamento, é porque ele está fazendo o trabalho dele 100% correto… o que pesa mesmo é a quantidade de carros". Conferido com a loja de meta 5: quem vende 2 e financia os 2 tira 43,2; quem bate a meta sem financiar nenhum tira 55,5.
- **O que mudou:** nada no código.

### 2026-12-10 · GP encerrado fica com a regra que valia nele
- **Decisão:** mudar as regras da nota só vale para o GP aberto. Os GPs encerrados ficam com a regra do mês deles, inclusive na carta e na nota geral (que é a média das notas do mês). Os 3 números da carta (CAR, ACE, F&I) são a média de cada GP, cada um com os pesos do seu mês.
- **Motivo:** "se mudar a regra, só muda a regra pro GP que tá aberto. Os GP que estão fechados não muda nada, daí fica fechado na regra que tava naquele mês."
- **O que mudou:** `SellerNumbers.settings` (preenchido em `getSellerNumbers` com `getSettingsFor(month)`); `cardScore` usa a regra dos números, e `averageScore` devolve os pilares pela média dos GPs; a regra padrão usa o recorde de antes do GP (`getStoreRecords(before)`, `baseSettings(month)`), então um recorde novo não mexe em GP passado. No banco nada muda: a regra salva já valia do mês em diante.

### 2026-12-10 · Pista animada no código, com a skin ativa de cada piloto
- **Decisão:** o tabuleiro sinuoso continua (largada até a bandeirada, marcos 70, 80 e 100) e ganha cenário e movimento feitos no código, não no Blender. Cada piloto aparece na pista com o carro que ativou na Garagem (o hatch, sem skin).
- **Motivo:** "quero sempre a visualização da skin ativa na pista, e quero uma pista bem produzida e com a sensação de movimento"; escolheu "Tabuleiro em movimento" e "No código"; aprovou a prévia ("Ficou bom!").
- **O que mudou:** `app/gp/_components/race-board.tsx` (grama, brita e barreira de pneus por fora das curvas, arquibancada com flashes, refletores, vinheta; faixa do meio, riscos de velocidade e zebras correm para a largada; carro com tremor e rastro; `trackCarImage(equipped)`) e animações `track-flow`, `car-rumble`, `car-trail`, `crowd-flash` em `app/globals.css`. Com movimento reduzido, tudo fica parado.

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-10 · Os 6 troféus de estatística, com o CON
- **Decisão:** no fim de cada GP, quem tem o maior valor em cada estatística (VOL, ACE, FIN, PEN, APC, CON) ganha o troféu dela; empate dá a todos; valor zero não dá. O CON fica, mesmo que repita com o mesmo piloto em vários GPs.
- **Motivo:** "Aprovado, pode juntar na main com o CON".
- **O que mudou:** `lib/trophies.ts` (`kind: "stat"`, `statLeaders`, com as regras que valiam em cada GP). Não contam em vitórias nem pódios.

### 2026-12-09 · Conquistas apagadas; troféus atuais ficam; empate dá troféu a todos
- **Decisão:** saem as conquistas (bronze, prata e ouro com progresso). Vitória, pódio e recorde da loja continuam como troféus, junto com os 6 de estatística. Empate numa estatística: todos ganham.
- **Motivo:** "O de conquista pode apagar. Esse aí eu nem tinha pedido"; "se empatar pode dar o troféu pros dois".
- **O que mudou:** apagados `lib/badges.ts`, `components/badge-room.tsx` e `components/badge-emblem.tsx`; o perfil (`components/profile/profile-view.tsx`) perdeu a seção "Troféus" até a sala de troféus ficar pronta; `MONTHLY_GOAL_CARS` foi para `lib/default-settings.ts`.

### 2026-12-09 · Sala de troféus em galeria, só com o que foi ganho, e um troféu por estatística
- **Decisão:** troféus numa página própria (galeria), com atalho na Eu. Só aparece o que o piloto ganhou, nada apagado. Funciona como as insígnias do Cancha Club, mas não vai em cima da carta. Arte de cada troféu no Gemini, com a campanha do mês. Um troféu para o melhor de cada uma das 6 estatísticas no GP. Estatísticas do vendedor viram uma tela gerencial detalhada, útil também para o gerente.
- **Motivo:** "sou meio contra esse negócio de ficar aparecendo apagado as coisas… quando não tem, não aparece nada"; "pra cada estatística dá pra gente criar um troféu, pra quem for melhor"; "uma tela de estatísticas bem gerencial mesmo… pro gerente ver como que tá o desempenho de cada vendedor".
- **O que mudou:** ainda nada no código (tarefas 4 e 5 em `docs/tarefas.md`).

### 2026-12-08 · Na pista, balão com foto e número em vez da cor
- **O que mudou:** cada carro na pista é a arte vista de cima, na pintura original, com um balão acima: foto (ou iniciais), número de corrida embaixo. O seu balão tem a zebra e o "VOCÊ"; o do líder, anel dourado. Carro por posição (provisório): P1 lendária, P2–P3 épica, até P7 rara, o resto comum.
- **Motivo:** o dono pediu para eliminar as cores e "encontrar outra forma de identificar o piloto na pista"; aprovou a prévia.
- **Código:** `app/gp/_components/race-board.tsx` (`Balloon`, `trackCar`), `app/gp/page.tsx` (lê quem é você no cookie).
- **Balões que se encostam** (pedido do dono, mesmo dia): quando dois carros ficam perto, os balões se afastam (lado a lado ou um acima do outro) e a haste estica até o carro; também desviam das placas de nota (70, 80, 100). Código: `spreadBalloons` e `markerSpot` em `race-board.tsx`.

### 2026-12-07 · Uma classificação só, pela nota do mês
- **O que mudou:** a Corrida e o Início mostram só a classificação pela nota. Carros e acessórios viraram "Destaques do mês" (quem vendeu mais de cada um), e a tabela "GP a GP" do perfil mostra a posição só na nota.
- **Motivo:** o dono achou o app "meio confuso, com muita informação". Três classificações deixavam a corrida sem um vencedor claro.
- **Código:** `app/gp/page.tsx`, `app/gp/_components/gp-board.tsx`, `app/page.tsx`, `components/profile/history-table.tsx`.

### 2026-12-07 · Ticket médio do carro (TKT) saiu da nota (feito no Antigravity)
- **Motivo:** "não muda nada para a concessionária".
- **O que mudou:** o pilar Carros ficou com 65%, só de quantidade.
- **Onde estão os outros critérios e decisões de 2026-12-06:** `docs/criterios-novos.md` (F&I, nota do mês e geral, demonstrativo, cadastro manual, encerramento do GP, casa decimal).
