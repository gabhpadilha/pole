# Decisões · Economia do jogo

A mais nova em cima. Formato: `### 2026-12-10 · Fichas das vendas só quando o GP é encerrado
- **Decisão:** as fichas das vendas (e as 2 por carro do chefe de equipe) entram no saldo só quando o gerente encerra o GP. Até lá, o Box mostra "+X a receber quando o GP for encerrado". As fichas de curto prazo vêm das missões da semana, que continuam entrando na hora.
- **Motivo:** "às vezes lançam a venda errada e daí o vendedor usa as fichas… é melhor só quando fechar o GP, que tiver tudo conferido já"; "pra ter uma fonte de fichas mais de curto prazo, pode ser a questão das missões semanais".
- **O que mudou:** `private.saldo` conta só as vendas de GPs encerrados (migration `20261212120000_fichas_no_fim_do_gp.sql`); `lib/economy-server.ts` (`pendingSalesFichas`, `pendingFichas` no Box), `lib/team.ts` (`managerEarnedFichas` só GPs encerrados, `managerPendingFichas`), textos do Box, de Como funciona, do card da equipe e das estatísticas do chefe.
- **Cuidado que fica:** a missão também conta as vendas lançadas; se uma venda errada completar uma missão e depois for apagada, a missão volta a ficar incompleta e as fichas dela saem do saldo.

### 2026-12-09 · Correções antes de a loja começar a usar
- **Garagem do chefe de equipe:** o acesso do gerente que não corre sempre mostrava o Hatch de largada "Na pista", e a troca de carro parecia não funcionar (o banco gravava). Corrigido em `lib/economy-server.ts` (`loadState` lê o carro ativo do chefe também).
- **Abertura do pacote:** o clarão começava com 80% de branco desde o primeiro quadro (a animação com `both` aplica o 0% durante a espera), e a tela ficava "branco fosco" até o rasgo. Agora o clarão começa invisível e é uma luz da cor da raridade saindo do pacote, sem lavar a tela (`pk-flash` e `components/pack-stage.tsx`).
- **Acesso master (do dono):** recebeu 4.080 fichas (motivo `ajuste`) para abrir os 11 carros que faltavam e ver todas as animações. Motivo: "como é acesso master eu não vou usar isso para nada".

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-09 · Capa dos pacotes com a marca nova
- **Decisão:** a capa do pacote (`components/pack-cover.tsx`) deixa a fita VHS e segue a marca "Grade de largada": papel preto metalizado, tampa quadriculada, emenda na cor da raridade, o logo POLE no alto, o P gigante na cor da raridade saindo pela direita, o nome da raridade em Archivo larga e o pé com a faixa e a escada quadriculada. O lendário tem o P mais aceso. A abertura usa a mesma capa.
- **Motivo:** "usando essa nova identidade visual nossa, pode fazer a capinha para os pacotinhos… usando a logo e tal".
- **O que mudou:** só `components/pack-cover.tsx` (saíram as linhas de varredura e a zebra).

### 2026-12-09 · Fichas das vendas e prêmios do GP nas mãos do gerente
- **Decisão:** em Regras, o gerente define as fichas de cada venda (carro, + acessório, + financiado na loja; de 0 a 50 cada; padrão 10, 5, 5) e o pacote de cada faixa da classificação no fim do GP (1º Lendário, 2º e 3º Épico, do 4º até a metade Raro, da metade para baixo Comum; cada faixa pode ser "Nada"). Para ganhar prêmio, o piloto precisa ter vendido um mínimo de carros no GP (padrão 1, de 0 a 20). A regra vale do GP em que foi salva em diante: vendas de GPs passados mantêm o valor da época (senão o saldo de quem já gastou podia ficar negativo); o GP encerrado usa a regra que valia nele. Repetida continua virando metade do preço em fichas. As fichas do chefe de equipe ficam fixas (ele não define o próprio pagamento). Os pesos da nota já eram do gerente.
- **Motivo:** "quero deixar o mais customizável possível essa questão das regras, economia, na mão do gestor"; "acho melhor pacote (vencedor pacote lendário, pódio épico, uma parte do ranking raro, outra parte comum)". Aprovou a proposta e a prévia com "Ok".
- **O que mudou:** `lib/economy.ts` (`EconomyRules`, `DEFAULT_ECONOMY_RULES`, `parseEconomyRules`, `isValidEconomyRules`, `gpPrize`, `gpPrizePack`, `salesFichas` com a regra; saiu `podiumPack`), `lib/store.ts` (`economyRulesFor`), `lib/economy-server.ts`, `app/regras/_components/economy-form.tsx`, actions `saveEconomyRules` e `closeGp` (manda a classificação inteira), Box ("Como ganhar fichas") e Como funciona com os valores da loja, capa "Prêmio do GP". Migration `20261211120000_economia_do_gerente.sql`: tabela `regras_economia`, `salvar_economia`, `private.economia`, `private.saldo` com a regra do mês de cada venda, `encerrar_gp` com as faixas.

### 2026-12-10 · Chefe de equipe: o gerente ganha fichas pela equipe
- **Decisão:** o gerente que não corre é o "chefe de equipe": tem carta, carro, Box e Garagem; não entra na classificação. Fichas: 2 por carro que a loja vende (na hora); quando o GP encerra, +20 por vendedor que bateu a meta de carros, +100 se a loja somou a meta de todos e +100 se alguém quebrou um recorde da loja (carros ou acessórios de um vendedor no mês, contra os GPs encerrados antes). Sem missões. Gerente que também vende fica como piloto (por enquanto não existe).
- **Motivo:** "o gerente pode ter acesso a tudo que os vendedores tem… mas no caso dele ele conseguiria fichas dependendo do desempenho geral dos seus vendedores"; "por enquanto consideramos que o gerente não vende… gostei das suas sugestões"; aprovou a prévia: "Aprovado". A conta dá uns 300 a 400 por mês numa loja de 6 a 8 vendedores, perto de um vendedor médio.
- **O que mudou:** `lib/team.ts`, `lib/team-fichas.ts`, migration `20261210200000_chefe_de_equipe.sql` (saldo do gerente, `bonus_equipe` no `encerrar_gp`, motivo `equipe`, bônus dos GPs já encerrados pagos na migration), `lib/economy-server.ts` (Box do chefe), "Como ganhar fichas" e Como funciona.

### 2026-12-08 · Um pacote por raridade, sempre com um carro que falta; fichas não vencem
- **Decisão:** sai o pacote de 3 itens sorteados por chance (100 fichas) e sai o Vácuo. No Box ficam 4 pacotes, um por raridade: Comum 60, Rara 150, Épica 400, Lendária 800. Cada um traz 1 carro com a carta daquela raridade, sorteado entre os que o piloto ainda não tem. Com todos da raridade, o pacote mostra "Completo"; sem carro na raridade ainda, "Em breve". É cumulativo: os carros de um evento continuam nos pacotes depois que ele acaba, e os do evento mais novo ganham o selo "Novo". Fichas não vencem (o saldo soma as vendas de todos os GPs). Presentes: boas-vindas vira Pacote Raro; pódio P1 Pacote Épico, P2 e P3 Pacote Raro. Presente de raridade já completa vira metade do preço do pacote em fichas.
- **Motivo:** "botar loot box dentro de um negócio de trabalho é meio estranho… a aleatoriedade ser qual das skins daquela raridade que vai vir"; "a lendária bem mais cara… pro cara ter que vender carro e ir farmando ficha"; "um cara que bater a meta uns 2 meses consegue juntar a fichinha pra comprar a lendária"; "acabou o evento, mas continua a skin no pacote". Aprovou com "Isso, pode implementar assim".
- **O que mudou:**
  - `lib/economy.ts`: `PACK_PRICES`, `PACK_NAMES`, `rarityPack`, `packPool`, `missingFrames`, `rollPack(pack, state)` com 1 carro, `applyPack` com 1 item, `totalSalesFichas`. Saíram `PACK_PRICE`, `ITEMS_PER_PACK`, `editionPack`, o Vácuo e as chances e devoluções de `RARITIES`.
  - Box: `shop-packs.tsx` no lugar de `shop-edition.tsx` e `slipstream-card.tsx`; "Meus pacotes" deixa lacrado (Em breve) o presente de raridade sem carro.
  - Abertura: um carro só, sem a tela "O que veio no pacote" (saiu `pack-contents.tsx`). Capa do pacote na cor da raridade.
  - `lib/event-cars.ts`: campo `event` e `LATEST_EVENT` para o selo "Novo".
  - Textos: "Como ganhar fichas" mostra o preço dos pacotes; `/como-funciona` e README reescritos.

### 2026-12-10 · Missões: o gerente escolhe desafios, meta e fichas
- **Decisão:** em Regras, o gerente liga ou desliga as missões (sem configurar, ficam desligadas). Ligadas, ele marca quais dos 4 desafios valem (carros vendidos, carros com acessório, carros financiados na loja, R$ em acessórios) e, para cada um, a meta da semana (a mesma para a equipe toda) e as fichas que paga (1 a 200). Todas as marcadas valem, sem sorteio. Sem teto de fichas por semana: a tela mostra o total que cada vendedor pode ganhar. Mudança com a semana começada vale na segunda seguinte. Saiu a meta automática (1/4 da média de cada um) e as 20 fichas fixas.
- **Motivo:** "deixar isso a controle do gerente da loja… tanto de peso de valor de fichas que vão dar, quais os desafios"; "se ele não colocar nada, é porque tá desativado".
- **O que mudou:** `lib/economy.ts` (`MissionSettings`, `MISSION_LABELS`, `MISSION_SUGGESTIONS`, `parseMissionSettings`, `fichas` na `Mission`); `lib/economy-server.ts` (`loadMissionSettings`, demo com 3 missões ligadas); `app/regras/_components/missions-form.tsx`; action `saveMissionSettings`; migration `20261210130000_missoes_do_gerente.sql` (tabela `config_missoes`, coluna `missoes.fichas`, `salvar_missoes`, `minhas_missoes` e `private.saldo` novos). Textos do Como funciona e do "Como ganhar fichas".

### 2026-12-09 · Missões viram regra do gerente, desligadas por padrão, e saem da Box
- **Decisão:** o gerente tem um interruptor em Regras para ligar ou desligar as missões. Sem configurar, ficam desligadas e não aparecem. Ligadas, ele escolhe os desafios, a meta e as fichas de cada um. As missões saem da Box. O app pode ser lançado sem missões. Ainda a pensar: missões no Início, talvez no lugar do ranking.
- **Motivo:** "deixar isso a controle do gerente da loja… acho que é mais justo"; "se ele não colocar nada, é porque tá desativado"; "dá até pra gente lançar o aplicativo sem as missões no começo, pra ser simples".
- **O que mudou:** ainda nada no código (tarefa 2 em `docs/tarefas.md`). Muda o princípio de rodar sozinho só para as missões: sem o gerente, não há missão.

### 2026-12-08 · Garagem mostra só o que saiu no pacote; pacote mostra a carta inteira
- **Decisão:** a Garagem lista só os carros que o piloto tirou (mais o Hatch de largada): sem silhueta dos que faltam, sem "Em breve" e sem molduras avulsas. Tocar no carro abre a carta com o carro, e dali se ativa. Na abertura do pacote e no "O que veio no pacote", a carta aparece inteira (fundo, faixas e números), não só a borda.
- **Motivo:** "só o que o cara tirou ali no pacote… num fluxo mais simples"; "tem que ter o design completo ali na demonstração, mesmo que seja uma carta comum ou rara".
- **O que mudou:** `car-collection.tsx` sem bloqueados; saiu `frame-collection.tsx`; `CarCard` ganhou `hideCar`; `PackStage` e `PackContents` recebem o dono da carta (`CardOwner`) a partir do Box.
- **Pendente:** as épicas e lendárias provisórias que ainda saem no pacote não têm onde ser usadas até os pares delas chegarem.

### 2026-12-08 · Os 6 pares comuns e raros entram no app; a garagem vira a coleção
- **Decisão:** o dono aprovou as cartas de código dos 6 carros comuns e raros da Temporada 90 e mandou colocar no app.
- **Motivo:** "ficaram ótimas, essa já pode colocar no app, aprovado!"
- **O que mudou:**
  - Pacotes: comum e rara sorteiam os pares (`eventFrames` em `lib/event-cars.ts`, usado em `lib/economy.ts`). Épica e lendária seguem com as molduras provisórias da edição até os pares delas chegarem.
  - Garagem (`app/garagem/_components/car-collection.tsx`): carro na pista, coleção da temporada com o par padrão, os 6 carros (bloqueados em silhueta) e as 6 épicas e lendárias "Em breve". Tocar no carro abre a carta com o carro; "Ativar" troca a carta junto.
  - Saíram a garagem por objetivos (`garage-board.tsx`) e o aviso de carro conquistado (`conquest-modal.tsx`). O "Carros" do perfil conta a coleção (x/12), e o Início anuncia a Temporada 90.
  - Perfil: a carta segue o par ativo (`components/profile/framed-card.tsx`), com o padrão Largada quando não há carro ativo.
  - Abertura do pacote: o carro do par surge parado (`carSrc` em `DrivingCar`).

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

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

### 2026-12-08 · Cada carro vem com a sua carta (coleção Temporada 90)
- **Decisão:** a skin da carta fica atrelada a um carro, e o par sai junto no pacote.
- **Padrão base:** fora da coleção, vem com a conta. É a carta "Largada" com o hatch comum.
- **Coleção do primeiro evento:** 12 pares no tema Stock Car anos 90, 3 por raridade.
  - Comuns e raras: carta em código (borda simples; a rara com um detalhe a mais) e carro simples do Gemini.
  - Épicas e lendárias: carta e carro no Gemini.
- **Carros atuais:** só o hatch fica, como carro padrão. Os outros 11 são novos.
- **Garagem:** vira a coleção, e os carros por objetivo saem.
- **Motivo:** "vamos nos planejar melhor"; "comuns e raras você faz o design no código, num padrão simples… épica e lendária fazemos no Gemini".
- **Plano:** `docs/plano-colecao.md`. Prévia do padrão base em `/estudio` (`BASE_FRAME` em `lib/skins.ts`).

### 2026-12-08 · O carro sai no pacote, junto com a skin
- **Decisão:** a skin do pacote passa a ser borda, fundo e carro, todos na raridade dela. Os objetivos do tier deixam de entregar carro e passam a dar pacotes.
- **Motivo:** "Isso, o carro sai no pacote". O dono também quer o carro chegando andando na animação do pacote.
- **Código:** nada ainda. Ainda falta decidir quantos pacotes cada objetivo dá e o que acontece com os 9 carros da Temporada 1 e o carro de largada (`lib/garage.ts`).

### 2026-12-08 · Garra vira Vácuo, nas cores do Pole
- **O que mudou:** a mecânica da Garra do Cancha ganhou nome próprio no Pole: **Vácuo** (pegar o vácuo de quem vai na frente). A barra saiu do laranja e passou para o vermelho e branco da zebra. Na abertura do pacote não aparece a chance do pacote.
- **Motivo:** "Passa para paleta de cores do pole, e muda o nome também". Sobre a chance: "se os pacotes têm raridade garantida, não precisa".
- **Código:** `SLIPSTREAM_GOAL`, `slipstreamPack`, `slipstreamStatus`, campo `slipstream` em `lib/economy.ts`; id do pacote `vacuo-<n>`; `app/box/_components/slipstream-card.tsx`.

### 2026-12-08 · Box com a cara da Loja do Cancha, e Garra
- **O que foi decidido:** o Box copia a Loja do Cancha: saldo em pílula, "Meus pacotes" lacrados, capa do pacote, animação de abrir e "O que veio no pacote". Das mecânicas do Cancha, entra só a **Garra**: cada pacote aberto enche 1 e, a cada 10, sai um Pacote Lendário com 1 lendária garantida. O Pacote Lendário não conta para a Garra. Ficaram de fora: pacotes de faixas, bônus diário e Mercado.
- **Motivo:** "Dá pra gente copiar a loja igual é do Cancha? Pra ficar algo bem legal." Na pergunta das mecânicas, o dono escolheu só a Garra.
- **Número a calibrar:** a meta de 10 pacotes é proposta da Direção (com uns 4 pacotes por mês, sai um Lendário a cada 2 ou 3 meses).
- **Código:** `GARRA_GOAL`, `garraPack`, `garraStatus` e o campo `garra` em `lib/economy.ts`; telas em `app/box/`.

### 2026-12-08 · Primeira versão das fichas no protótipo
- **O que entrou:** fichas por venda do GP atual, 3 missões da semana, pacote de boas-vindas (1 rara garantida), prêmio do pódio do último GP, pacote da edição do mês (100 fichas, 3 molduras, 70/22/7/1), repetida vira fichas, molduras na Garagem e na carta. Tudo salvo no aparelho (`pole:economia:<id>`).
- **Ficou para depois:** encalhado (+10) até existir a data de entrada no estoque; missões e fichas no banco.

### 2026-12-08 · Gamificação que roda sozinha (plano aprovado)
- **O que foi aprovado:** o plano de `docs/plano-gamificacao.md` ("acho que fica bom assim"). São três camadas:
  - **o motor:** fichas por venda, 3 missões automáticas por semana, pacotes, encerramento automático do GP no dia 5;
  - **o conteúdo:** comuns no código e um calendário de 12 edições que volta a cada ano com o selo do ano;
  - **o extra, opcional:** edições especiais.
- **O que foi decidido junto:**
  - 4 raridades;
  - sem dinheiro de verdade;
  - status (nota, tier, pódio, troféus) separado de coleção (skins);
  - edições preparadas em lote, com antecedência.
- **Motivo:** o dono teme o app "cair no ostracismo" se ele não puder cuidar. Quer que "se der alguma zica, ele continua funcionando", e que o gerente administre a loja, sem depender de atualizações mensais.
- **O que substitui:** a decisão de 2026-12-05 ("objetivos, sem moeda") e os 9 carros por objetivo, quando for implementado.
- **Código:** nada ainda. Os números da economia são uma primeira proposta, a calibrar.

### 2026-12-08 · Faltava motivo para voltar ao app
- **O que o dono disse:** comparou com o Cancha Club (moedas, pacotes, skins em 4 raridades por evento) e disse que os troféus e os objetivos que liberam carros estavam "muito simples demais, ficou pobre demais".
- **A vantagem do Pole:** tem dados de confiança (vendas fechadas), e no Cancha a fonte são notas dadas pelos próprios jogadores.
