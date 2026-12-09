# Decisões · Estúdio de cartas

A mais nova em cima. Formato: `### 2026-12-09 · Verso da carta com a marca nova
- **Decisão:** o verso (`components/card-back.tsx`, o que sobe de costas na abertura do pacote) segue a marca "Grade de largada": placa preta com a cor da raridade no alto, fio e moldura interna na cor da raridade, quadriculado que se desfaz do pé para cima, o P grande com o quadrado vermelho no meio e o logotipo POLE no pé. Saíram a zebra, o "POLE." retrô e as linhas de VHS.
- **Motivo:** "faz o verso da carta com a identidade nova também".
- **O que mudou:** só `components/card-back.tsx`.

### 2026-12-10 · Troféus no tema de cada evento, 5 artes por evento
- **Decisão:** cada evento traz os seus troféus no tema dele. São 5 artes do Gemini por evento: o troféu do GP em ouro, prata e bronze (a mesma peça em 3 metais), o do Recorde da loja e um de estatística, com um disco liso onde o app escreve VOL, ACE, FIN, PEN, APC ou CON. Na Temporada 90: troféu de corrida de verdade dos anos 80 e 90 (taça polida com faixa quadriculada e bonequinho com a bandeira no topo, base de madeira envernizada com plaquinhas pretas; o Recorde é uma torre de madeira laqueada vermelha com taça cônica cromada). A estatística vai escrita numa plaquinha preta lisa.
- **Motivo:** escolheu "5 artes" em vez de uma por estatística; "queria na temática dos anos 90 Stock car, cada evento vai trazer o troféu na temática" (a primeira versão, com uma taça genérica, foi trocada); a segunda, com stock car dourado, capacete e volante sobre base pintada como os carros, também não: "Não sei se eu curti, queria algo nessa pegada aqui" (fotos de troféus reais dos anos 90).
- **O que mudou:** roteiro em `docs/eventos/roteiros/13-trofeus.md`; originais em `docs/eventos/t90/trofeus/`, recorte com `scripts/trofeus/recortar.py` (tira o preto da borda e o preto quase puro preso entre as alças; as plaquinhas ficam) para `public/trofeus/t90/`. `lib/trophy-art.ts` escolhe os troféus do evento pelo mês do GP; o `TrophyEmblem` mostra a arte nos tamanhos grandes (galeria, último troféu, painel) e a sigla da estatística em dourado na plaquinha; nos ícones pequenos (filtros e resumo) fica o desenho em SVG.

### 2026-12-09 · Foto na largura toda da carta, até o pé, por baixo do nome
- **Decisão:** na carta com o carro (`CarCard`), a foto ocupa a largura inteira do miolo e desce até o pé da carta, passando por baixo do nome; sai o esmaecido de 28% no pé da foto (fica o degradê escuro do rodapé, que segura a leitura do nome). A faixa de notas continua por cima da foto. A área ficou com 0,69 de proporção, a mesma do recorte (0,70): as fotos já salvas não precisam ser refeitas.
- **Motivo:** "quero que a foto ocupe a largura completa da carta, e vá até o final na parte de baixo, surgindo por baixo das letras do nome" (print da carta do Paulo Henrique no celular).
- **O que mudou:** `components/car-card.tsx` (caixa da foto `inset-x-0 top-[13%] bottom-0`, sem `card-photo-mask`); comentário de `CARD_PHOTO_RATIO` em `lib/photo/cutout.ts`.
- **Ajuste no mesmo dia:** só a caixa não bastou ("ainda continua espremido no meio, e não está surgindo por baixo do texto do nome"). O recorte (`lib/photo/cutout.ts`) agora põe os ombros de borda a borda (`FRAME_PER_SHOULDERS` 1,2 → 1,02) e, quando a foto acaba antes do pé do quadro (selfie cortada no peito), aproxima até o pé da foto bater no pé da carta. Vale para fotos enviadas depois disso: quem já tem foto precisa enviar de novo.

### 2026-12-09 · GT Marinho aprovado: as 3 lendárias da Temporada 90 estão prontas
- **Decisão:** o GT Marinho (azul-marinho com blocos amarelo e branco, rodas douradas, rosa dos ventos dourada no topo da moldura, fundo de pista molhada à noite) entra como a terceira lendária, com vídeo de chegada e anel. Aceito mesmo lembrando um GT alemão real.
- **Motivo:** "aprovado, joga na main".
- **O que mudou:** a moldura do Gemini veio baixa (altura/largura 1,46): o meio das laterais foi alongado (cantos e brasão intactos) e o fundo cortado nas laterais, sem esticar, para ficar no formato das outras (1190 / 1966). `pintar.py --fechar` tapa os buracos que o recorte abre em partes brancas dentro do carro. Vídeo de 1.625 ms (quadro 960×280). Catálogo do banco: migração `20261210200000_lendaria_gt_marinho.sql`, aplicada depois do deploy.

### 2026-12-09 · GT Sol aprovado: a 2ª lendária
- **Decisão:** o GT Sol (amarelo e branco, sol no capô e na lateral, brasão de sol no topo da moldura) entra como a segunda lendária da Temporada 90, com vídeo de chegada e anel, igual ao GT Flecha. Aceito mesmo parecido com um GT real e com o sol lembrando um emblema de combustível.
- **Motivo:** "aprovado, pode jogar na main".
- **O que mudou:** carta `t90-gt-sol` em `lib/card-art.ts` (borda de 68 px, com o `hole` medido à mão porque o vão escuro se juntava ao buraco), carro com vídeo de 2.458 ms (quadro 960×334) em `lib/event-cars.ts`, artes em `docs/cartas/t90/gt-sol/`. Catálogo do banco: migração `20261210180000_lendaria_gt_sol.sql`, aplicada depois do deploy.

### 2026-12-09 · Anel da lendária centrado na carta e carta menor no perfil e na Garagem
- **Decisão:** em toda tela, o anel fica no centro da carta, atrás dela, e nada passa da largura da tela. No perfil e na Garagem a carta fica menor para caber com o carro.
- **Motivo:** "a carta tá ocupando mais que o tamanho da tela… o círculo ficar perfeitamente centralizado ao meio da carta… na garagem… ficou maior que o normal e sem mostrar o círculo".
- **O que mudou:** o anel fica dentro da caixa da carta (sem o carro), centrado, com 116% da largura e recortado num círculo para a rotação não criar rolagem lateral. Perfil: carta com até 18rem (era 20rem). Garagem: janela com `min(78vw, 18rem)` (era `min(92vw, 22rem)`) e `overflow-visible`, porque a janela cortava o anel.

### 2026-12-09 · GT Flecha aprovado: a 1ª lendária, com vídeo de chegada e anel
- **Decisão:** o GT Flecha entra como a primeira lendária da Temporada 90. Na abertura do pacote, o vídeo do Gemini do carro chegando; atrás da carta, o anel do Gemini girando devagar, com brilho dourado e faíscas; brasão dourado no topo da moldura.
- **Motivo:** "ficou ótimo, aprovado".
- **O que mudou:** `EventCar.arrival` (vídeo por carro, `eventCarArrival`) usado no `DrivingCar`; `CardArt.ring` desenhado em `RarityPieces` da `car-card.tsx`; anel recortado por `scripts/cartas/peca.py`; vídeo por `scripts/carros/video.py ... --inicio 0.95` (1.625 ms, quadro 960×348). Carta `t90-gt-flecha` com borda de 89 px. Catálogo do banco: migração `20261210120000_lendaria_gt_flecha.sql`, aplicada depois do deploy.

### 2026-12-09 · Turismo Verde entra: as 3 épicas da Temporada 90 estão prontas
- **Decisão:** o Turismo Verde (3ª e última épica) entra como veio do Gemini. Com Stock 90 e Preto e Ouro, o pacote Épico tem as 3 do evento.
- **Motivo:** "vamos pro turismo verde, né? a última épica".
- **O que mudou:** carta `t90-turismo-verde` em `lib/card-art.ts` (borda de 78 px), carro em `lib/event-cars.ts`, artes em `docs/cartas/t90/turismo-verde/`.

### 2026-12-09 · Fundo da carta de arte não passa da moldura; Preto e Ouro entra
- **Decisão:** o fundo das cartas de arte (épica e lendária) fica dentro da moldura e não vaza nos cantos. O Preto e Ouro (2ª épica) foi aceito como está, mesmo parecido com um sedã alemão real de 1990.
- **Motivo:** "o fundo parece estar vazando a carta. Ajusta o fundo para ele ficar dentro da borda". Sobre o carro: "não tem problema, pode seguir assim. Por enquanto não tem nada oficial".
- **O que mudou:** em `components/car-card.tsx` o fundo vai só até o meio da faixa da moldura (metade do `hole` de cada lado), que é sólida e cobre o resto. Vale para todas as cartas de arte, sem medir de novo. Carta do Preto e Ouro: `t90-preto-e-ouro`, montada com a borda de 86 px.

### 2026-12-09 · Na abertura do pacote, só o design da carta
- **Decisão:** a carta que gira na abertura do pacote mostra só a moldura e o fundo, sem nota, stats, foto e nome, como no Cancha. Na garagem e no perfil, a carta continua completa.
- **Motivo:** "só aparecendo a borda e o fundo ali fica mais interessante na revelação… se a pessoa não tem a foto dela ali, fica aquele personagem pretinho ali, mó feio".
- **O que mudou:** a `CarCard` ganhou `designOnly`, usado em `components/pack-stage.tsx`. A regra do insulfilm ficou nas "Regras que não mudam" da `linha-de-montagem`.

### 2026-12-09 · Épica sem vídeo; o Stock 90 entra no app
- **Decisão:** a épica usa a animação básica do pacote (o carro surge parado, num clarão). O vídeo do carro chegando fica só para a lendária. O Stock 90 (primeira épica) foi aprovado com o vidro escuro.
- **Motivo:** "as épicas vão fazer com a animação básica. Só nas lendárias que vão fazer o vídeo dela entrando".
- **O que mudou:** nada no código (carro de evento já surge parado). Documentação: `linha-de-montagem`, `conhecimento.md`, `docs/prompts-carros.md` e os roteiros 07 a 09. A carta do Stock 90 está em `lib/card-art.ts` (`t90-stock-90`), montada com `scripts/cartas/montar-carta.py ... 77` (o 4º argumento é a espessura da borda).

### 2026-12-09 · Carro vem do Gemini com insulfilm bem escuro
- **Decisão:** o prompt do carro pede vidro com insulfilm bem escuro, quase preto, sem mostrar o banco por dentro. Nada de simular a transparência do vidro no código.
- **Motivo:** "se ele vier com um isofilme bem escuro, não precisa recortar nada, daí fica certo… a gente quer ficar simulando essa transparência do vidro… isso vai ficar muito ruim".
- **O que mudou:** `docs/prompts-carros.md`, os roteiros 07 a 10 (a 3/4 pede o vidro escuro; a de lado e a de cima repetem "the same very dark tinted windows") e a skill `linha-de-montagem`. O Stock 90 é refeito nas 3 vistas com o vidro escuro.

### 2026-12-09 · Vidros do Cupê Grupo A refeitos à mão (lado e 3/4)
- **Decisão:** o cinza do fundo do Gemini nos vidros vira vidro fumê escuro, com o contorno de cada vidro desenhado à mão e transição suave até a borracha. Vale para a vista de lado e a 3/4; a de cima fica como está.
- **Motivo:** "nas bordas da janela, dá pra reparar a marca do corte ali que tá mal feito"; "do carro na transversal… nos vidros do lado direito, ainda dá pra ver a marca do cinza". A primeira versão (2026-12-08, automática e só na vista de lado) deixou borda dura e esqueceu a 3/4.
- **O que mudou:** `public/carros/cupe-grupo-a/{lado,34}.webp` e o script `scripts/carros/vidro.py` (polígonos guardados no topo dele). Na linha de montagem: depois do recorte, conferir os vidros num fundo escuro e ampliado; se sobrou cinza, usar o `vidro.py` carro a carro (o modo automático vaza para lataria branca).

### 2026-12-08 · Cartas comuns e raras da Temporada 90 aprovadas
- **Decisão:** a carta de código de cada carro comum e raro sai das cores dele: moldura na cor da carroceria, faixas diagonais do fundo nas cores da plotagem. A rara ganha um fio colorido por dentro da moldura.
- **Motivo:** "ficaram ótimas, essa já pode colocar no app, aprovado!"
- **O que mudou:** catálogo em `lib/event-cars.ts`, artes em `public/carros/<id>/` (34, lado, cima) e a prop `car` em `components/car-card.tsx`. A Cupê Grupo A ficou como está.

### 2026-12-08 · No pacote, comum e rara só surgem paradas; vídeo na épica e na lendária
- **Decisão:** ao abrir o pacote, o carro comum ou raro não chega andando: a imagem parada de lado surge num clarão, com a sombra no chão. O carro chegando em vídeo fica só para a épica e a lendária.
- **Motivo:** "pode ser a imagem parada do carro mesmo no pacotinho, pra ser uma animação mais simples… a gente já economiza também um pouco de trabalho".
- **O que mudou:** `components/driving-car.tsx` (ramo sem vídeo vira o surgir, `car-appear` em `globals.css`); saíram os aros que giravam (`lado-roda-*.webp`, `wheels` e `wheelImage` em `lib/car-art.ts`) e as animações de andar. Comum e rara não precisam mais de `--rodas` nem de vídeo.

### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-08 · Sem gasto nenhum: as artes continuam no app do Gemini, à mão
- **Decisão:** a API do Gemini, que é paga por imagem, não entra. O dono gera no app do Gemini e manda as imagens, e a Direção recorta e monta.
- **Motivo:** "eu não quero gastar nada com esse projeto".
- **Como aplicar:** não propor serviço pago (API de imagem ou vídeo, plano, crédito) sem o dono pedir. Para aliviar o trabalho dele, cada par sai como um roteiro de mensagens pronto para colar.

### 2026-12-08 · Carro e carta feitos juntos, par a par
- **Decisão:** cada par é feito inteiro antes do próximo. Na mesma conversa do Gemini, primeiro a 3/4 do carro e logo depois a carta, com o carro anexado. Não se fazem os 12 carros primeiro e as cartas depois.
- **Motivo:** "a gente tem que criar o carro e a carta junto, sabe? Pra ficar padrão".
- **O que mudou:** a skill `linha-de-montagem`.

### 2026-12-08 · Carro e carta são uma skin só; plotagem no estilo das referências
- **Decisão:** carro e carta se criam separados, mas no app são uma skin só ("no tratamento a gente trata como uma coisa só"). A plotagem segue as referências de turismo e GT dos anos 80 e 90 que o dono mandou, sem nenhuma marca real.
- **Arquivos:** o kit do evento 1 (Temporada 90), com 12 carros e os prompts de cada um, está em `docs/eventos/temporada-90.md`. O prompt-base em `docs/prompts-carros.md` ganhou `[MODELO]` e `[PLOTAGEM]` e a vista de lado.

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

### 2026-12-08 · Primeiro evento com tema Stock Car anos 90, e a disposição da carta
- **Decisão:** o primeiro evento tem um tema, e todas as cartas dele seguem esse tema. O tema é o Stock Car anos 90 (nome provisório: Temporada 90). No Gemini, primeiro a carta inteira, para escolher o estilo; depois as camadas. A borda fica limpa, sem objetos presos.
- **Disposição aprovada no caminho** (referência do dono: carta de piloto com a nota grande e a coluna de stats):
  - nota geral grande no alto à direita, com "GERAL" embaixo;
  - coluna de stats à direita (CAR, ACE e F&I);
  - foto grande no centro, com o número enorme e apagado atrás;
  - sobrenome enorme embaixo, com o primeiro nome em script dourado por cima;
  - carro estacionado na frente da carta, saindo por baixo da moldura.
- **O que saiu, a pedido do dono:** o número pequeno ("já tem o 7 como marca d'água") e o selo do tier ("fugiu da identidade da carta").
- **Motivo:** "seria melhor fazer um tema para o primeiro evento e fazer as cartas na temática".
- **Código:** `components/car-card.tsx`. A arte de Natal saiu de `public/` e de `lib/card-art.ts`; o script `scripts/cartas/montar-carta.py` continua. Prompts novos em `docs/prompts-cartas.md`.

### 2026-12-08 · Épicas e lendárias no Gemini, no padrão do Cancha
- **Decisão:** o dono vai gerar a moldura e o fundo das épicas e lendárias no Gemini, "no padrão do Cancha Club de qualidade". É uma camada por mensagem, com o gabarito 5 : 8,3, sobre preto puro, sem texto, pessoa ou carro. A lendária ganha peças soltas por trás (anel girando, bandeirinhas, gotas). Primeira leva: Trenó Turbo (épica) e Bandeirada de Ouro (lendária), da edição de dezembro.
- **Primeira arte (Trenó Turbo, épica):** a moldura e o fundo do dono vieram já na proporção da carta, 1552 × 2576. Os originais ficam em `docs/cartas/natal/`. O `scripts/cartas/montar-carta.py` faz duas coisas:
  - Moldura: o miolo sai vazio, a faixa de metal fica sólida, e o neon e o brilho entram só como luz, com a cor desmultiplicada.
  - Fundo: recorta na caixa da carta.
- **Na carta:** a saída fica em `public/cartas/natal/`, e as medidas, em `lib/card-art.ts`. A `CarCard` usa a arte quando a moldura da edição tem uma. Ordem das camadas: fundo, conteúdo no miolo, moldura por cima e carro por cima de tudo. Na épica com arte, o anel de código sai.
- **Arquivos:** prompts em `docs/prompts-cartas.md`, gabarito em `docs/cartas/gabarito-5x8.png`. A prévia da carta com o carro (`components/car-card.tsx`, em `/estudio`) é a base onde as artes vão entrar.

### 2026-12-08 · Cor do piloto sai do app inteiro
- **Decisão:** não existe mais cor do piloto. Na carta (atual, mini e retrô) o acento `--livery` passa a ser a cor do tier (Rua, Pista, Elite); no pôster do vencedor, o dourado de P1. O carro de lado da garagem e das conquistas fica na cor do tier do carro.
- **Por quê:** o dono: "as cores estão sendo algo a mais desnecessário… eliminar isso". Aprovou a troca ("Pode seguir tirando a cor do resto do app").
- **Código:** apagados `components/livery.ts`, `components/top-car.tsx` e `hooks/use-driver-livery.ts`; saíram `Seller.livery`, `liveryKey` e os tokens `--color-livery-*`. `scripts/carros/pintar.py --todas` gera só o azul original.

### 2026-12-08 · O carro fica na cor original, sem a cor do piloto
- **Decisão:** o carro não é mais repintado na cor do piloto: cada carro fica com a pintura da arte. A chegada no pacote usa um vídeo só por raridade (`chegada.mp4`). O recorte usa o fundo vazio do começo do vídeo: tira o halo cinza, escurece o vidro e mantém a sombra real no chão. Na pista, o piloto é identificado pelo balão com foto e número (ver Corrida).
- **Por quê:** o dono achou que pintar nas 20 cores virou gargalo (20 arquivos por vista, recorte e pintura conferidos cor a cor) e não acrescenta. Também achou o recorte estranho: vidro mostrando o cinza do estúdio, pé do pneu cortado, carro sem sombra e vermelho chapado.

### 2026-12-08 · Chegada do carro em vídeo do Gemini (Veo), não em imagem parada
- **Decisão:** o carro chega no pacote num vídeo gerado pelo Gemini a partir da vista de lado (câmera parada, fundo cinza liso, pintura azul). `scripts/carros/video.py` recorta quadro a quadro, tira o cinza das bordas e pinta nas 20 cores; o MP4 leva a transparência na metade de baixo e o `components/arrival-video.tsx` junta as duas no navegador (toca em iPhone). Raridade sem vídeo ainda usa a imagem de lado.
- **Por quê:** o dono achou a imagem parada deslizando uma colagem, com cinza do fundo na pintura e roda que não rola. No vídeo a roda rola, a suspensão afunda e o reflexo anda. Primeiro teste: lendária. O dono achou travado a 24 quadros: o script cria quadros intermediários e grava a 60. Depois achou o carro piscando parado (cada quadro recortado sai um pouco diferente na asa, sombra e cinza): o vídeo agora acaba quando o carro para e congela numa imagem montada dos quadros finais; o balanço de motor ligado é do app.

### 2026-12-08 · O carro chega andando na abertura do pacote
- **Pedido:** "queria que ele chegasse andando na animação do pacote", e mais sensação de movimento na pista.
- **Como ficou:** sem 3D. Com a vista de lado do Gemini, os aros recortados giram e a chegada é feita em código (`components/driving-car.tsx`). Converter imagem em 3D ficou de fora por agora: o resultado costuma sair com detalhe derretido e rodas grudadas, e não há placa de vídeo aqui.
- **Próximo:** movimento na pista do GP, com a vista de cima.

### 2026-12-08 · Gemini aprovado para os carros
- **Decisão:** o dono aprovou a lendária gerada no Gemini, vista na garagem e na pista nas cores dos pilotos ("pode seguir"). Os carros saem do Gemini com `docs/prompts-carros.md`; a comparação pela Vercel ficou de fora, porque o AI Gateway recusou o acesso.
- **Fluxo:** o dono gera a vista 3/4 e a de cima. A Direção passa as duas pelo `scripts/carros/pintar.py` e liga no app.
- **Próximos:** comum, rara e épica.

### 2026-12-08 · Carros no nível de miniatura de colecionador, com arte do Gemini
- **Nível de detalhe:** o das 3 fotos de miniaturas premium que o dono mandou (`referencias.md`).
- **Arte do Gemini:** "se quiser poderíamos fazer a arte pelo Gemini". Os carros montados por script no Blender foram recusados (`recusados.md`).
- **Onde o carro aparece:** abertura de pacote, garagem e pista do GP.
- **Proposta da Direção:** duas vistas por carro (3/4 de frente e de cima), fundo recortado e pintura trocada por script para as 20 cores. O Blender fica para o palco da revelação, com o carro entrando por cima. Prompts em `docs/prompts-carros.md`.
- **Código:** nada ainda.

### 2026-12-08 · Carro preso à carta, raridade com peças externas e animação no Blender
- **O carro vai junto com a carta.** A cor do piloto continua: é a referência do piloto no carro e na carta.
- **O que a skin muda na carta:** o desenho da borda, o padrão do fundo e outros detalhes.
- **Peças fora da carta marcam a raridade**, como no Cancha. Exemplo: a Destino tem um círculo que gira atrás da carta e runas flutuando em volta.
- **Carros no estilo carrinho de Hot Wheels.** Os mais simples ficam nos níveis mais baixos, e os mais sofisticados nos mais raros.
- **Animação de revelação no Blender**, com as skills `blender-*` (as mesmas do Cancha). O carro fica em destaque e a carta surge no fundo.
- **Motivo:** o dono gostou do conceito retrô, mas não do desenho da prévia em código (veja `recusados.md`).
- **Código:** nada ainda. A prévia `/estudio` (`RetroCard`) fica só como rascunho do conceito.

### 2026-12-08 · Como as artes vão ser feitas: só a arte pela IA, o texto pelo código
- **Quem gera o quê:** a IA gera só a moldura, a textura ou o carro, sem texto e com o miolo vazio. Nome, nota, número, tier e foto são escritos pelo código.
- **Uma carta por vez:** primeiro uma carta perfeita (a do dono), depois replicar.
- **Raridades:** 4, as mesmas do Cancha Club (comum, rara, épica, lendária).
- **Cada GP é uma edição.** A lendária e a épica são arte com curadoria; as raras e as comuns são feitas no código.
- **Kits com antecedência:** o dono prepara edições em lote, num fim de semana livre ("a gente consegue fazer bastante design de cartas e fazer rolar, já com antecedência").
- **Plano inteiro:** `docs/plano-gamificacao.md`.
- **Motivo:** as cartas do Gemini saíram genéricas (veja `recusados.md`), e o dono quer "a mesma curadoria do Cancha".
- **Código:** nada ainda.

### 2026-12-07 · Tema: Stock Car retrô anos 90 / VHS
- **Escolha:** entre três caminhos (figurinha de álbum, Stock Car anos 90, racha noturno neon), o dono ficou com o Stock Car anos 90: "Essa vibe meio retrô assim, curti."
- **Elementos:** cores de patrocínio, adesivos nos carros, textura de fita, pódio com champanhe.
- **Molduras propostas por tier:**
  - Rua: adesivo de vinil gasto.
  - Pista: placa de alumínio rebitada, com patrocinadores inventados e faixa xadrez.
  - Elite: troféu cromado e dourado, com fibra de carbono.
- **Motivo:** "sem tema fica difícil de conseguir gerar alguma coisa".
- **Código:** nada ainda. O app segue com a paleta grafite e vermelho até o tema ser aplicado.

### 2026-12-07 · 20 cores de piloto e acabamento por tier (feito no Antigravity)
- **Cores:** 20 cores oficiais (`components/livery.ts`). O gestor atribui uma cor a cada vendedor em Gestão → Equipe.
- **Acabamento da carta:** segue o tier (Rua fosco, Pista metal escovado, Elite ouro e carbono). A borda, o brilho e o número usam a cor do piloto.
- **Carro:** sempre na cor do piloto. O tier muda faixa, aerofólio e rodas.
- **Detalhes:** `docs/plano-cartas-e-garagem.md`.
