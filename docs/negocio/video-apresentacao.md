# Vídeo de apresentação para a diretoria

Vídeo comercial para convencer o diretor a usar o Pole no setor comercial. Feito em 2026-12-12.

- **Versão 2, a principal:** `docs/negocio/pole-apresentacao-v2.mp4` (1 min 52 s, com trilha). Foi refeita para ter mais movimento.
  - **Abertura:** o carro cruza a tela, a bandeira quadriculada cai e o logo bate.
  - **O desafio:** cada frase bate na tela e é riscada de vermelho.
  - **A pista:** o traçado é desenhado, um carro percorre e o celular entra em 3D com a corrida.
  - **A nota:** um medidor sobe de 0 a 70 e depois a 100.
  - **A carta:** entra girando em 3D.
  - **Recompensas:** um carrossel da garagem e o pódio com os troféus da Temporada 90 e confete.
  - **O gerente e o calendário:** os celulares em leque e o calendário de 12 GPs.
  - **Fim:** a largada com as luzes sobre a arte do evento.
  - **A trilha:** 120 BPM, sintetizada do zero e sem direitos de terceiros.
  - **O projeto:** `docs/negocio/video-hyperframes-v2/`, onde a trilha sai do `trilha.py`.
- **Versão vertical, para celular:** `docs/negocio/pole-apresentacao-vertical.mp4` (1080 × 1920, mesma duração e mesma trilha da versão 2). Serve para mandar no WhatsApp ou mostrar no celular.
  - **O projeto:** `docs/negocio/video-hyperframes-vertical/`, uma cópia da versão 2 com as cenas recompostas para a tela em pé.
- **Versão HyperFrames 1:** `docs/negocio/pole-apresentacao-hyperframes.mp4`. Tem animações GSAP: transição com faixa vermelha e quadriculado, logo montado peça por peça, luzes de largada, barras e números que contam, e a pista rodando no celular. Tem efeitos sonoros (passagem, bipes das luzes, batida grave no logo), mas não tem música.
  - **O projeto:** `docs/negocio/video-hyperframes/`. Para editar, mude o `index.html` (textos e tempos). Rode `npx hyperframes check` e depois `npx hyperframes render -o saida.mp4` dentro da pasta (precisa de Node 22 e ffmpeg). O HyperFrames é de código aberto e não custa nada.
- **Primeira versão (Playwright e ffmpeg):** `docs/negocio/pole-apresentacao.mp4`. É horizontal (1920 × 1080, para reunião ou TV), dura 1 min 47 s e não tem som.
- **Quadros:** `docs/negocio/pole-apresentacao-quadros.jpg`.
- **Telas:** são do app em modo demonstração, com a "Concessionária Exemplo" e pilotos fictícios. Não aparece nome nem venda real.
- **Sem som de propósito:** o texto na tela se explica sozinho. Para narrar, use o roteiro abaixo; cada fala cabe no tempo da cena. Uma música de fundo sem direitos autorais (biblioteca do YouTube, CapCut) pode entrar no editor de vídeo do celular.

## Roteiro (cena, tempo, tela e narração sugerida)

| # | Cena | Tempo | Na tela | Narração |
|---|---|---|---|---|
| 1 | Abertura | 0:00 | Logo POLE. "Cada mês, um Grande Prêmio." | "Este é o Pole." |
| 2 | O desafio | 0:04 | Meta no quadro, ranking no WhatsApp, segunda quinzena perdida, acessório e F&I esquecidos | "Todo mês é a mesma história: a meta fica no quadro, quem está longe dela desliga na segunda quinzena, e acessório e financiamento ficam para depois do carro." |
| 3 | A ideia | 0:14 | Mês = GP, vendedor = piloto, venda = carro andando; tela Início | "O Pole transforma as vendas da loja numa corrida. Cada mês é um Grande Prêmio, cada vendedor é um piloto, e cada venda faz o carro dele andar." |
| 4 | Ao vivo | 0:22 | A pista animada no celular | "A corrida está no celular de cada vendedor, todo dia: quem está na frente, quanto falta para a meta e quantos dias faltam para a bandeirada." |
| 5 | Nota justa | 0:30 | Carros 65 %, Acessórios 20 %, Financiamento 15 %; 70 = meta, 100 = recorde; tela Regras | "Ganha quem vende melhor, não só quem vende mais. A nota soma carros, acessórios e financiamento. Bateu a meta, tira 70. Chegou ao recorde da loja, tira 100." |
| 6 | Carta | 0:40 | A carta do piloto | "Cada vendedor tem a sua carta, com a nota geral e o nível. Status não se compra: se conquista vendendo." |
| 7 | Motivação | 0:49 | Box (fichas e pacotes) e sala de troféus | "Vender rende fichas, que abrem pacotes de carros e pinturas para colecionar. Tem missões da semana e troféus para o pódio. E sem dinheiro de verdade: tudo sai das vendas." |
| 8 | Gerente | 0:58 | Gestão e estatísticas da equipe | "O gerente lança a venda em segundos, define as metas e os pesos da loja, acompanha a equipe contra a meta e encerra o mês revelando o pódio." |
| 9 | Roda sozinho | 1:09 | Um GP por mês, missões toda semana, evento temático por mês | "E o jogo roda sozinho: o gerente cuida da loja, o Pole cuida do resto." |
| 10 | O que muda | 1:16 | Time engajado, mais acessório e F&I, reconhecimento, números num só lugar | "No comercial, isso significa um time engajado do dia 1 ao 31, mais acessório e mais financiamento em cada venda, reconhecimento para quem entrega e os números da loja num só lugar." |
| 11 | Por que o Pole | 1:29 | Criado com quem viveu o salão, regras da loja, no celular sem instalar, sem custo de prêmio | "O Pole foi criado com quem viveu o salão de vendas. As regras são da loja, funciona no celular sem instalar nada e motiva sem custo de prêmio." |
| 12 | Fechamento | 1:39 | Logo. "Vamos largar?" Proposta: um GP de teste | "Vamos largar? A proposta é um GP de teste com o time comercial." |

## Cuidados

- **Sem promessa de número:** o vídeo não promete "+X % de vendas" porque ainda não há resultado medido. Depois do primeiro GP real, dá para trocar a cena 10 por números da loja, com a autorização dela.
- **"Um evento temático por mês"** é o plano do calendário (`docs/plano-gamificacao.md`). Hoje existe a Temporada 90.
