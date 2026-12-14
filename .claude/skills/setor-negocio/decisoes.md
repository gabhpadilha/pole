# Decisões · Negócio

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

### 2026-12-14 · Vídeo de apresentação na vertical, para celular
- **Decisão:** a versão 2 ganhou uma cópia vertical (1080 × 1920), com o mesmo roteiro, a mesma trilha e as cenas recompostas para a tela em pé (pista, carrossel, pódio, calendário e frases do desafio em tamanho que cabe).
- **Motivo:** "Consegue fazer esse videozinho que você tinha feito aí, só que no formato pra tela de celular?"
- **O que mudou:** foram criados `docs/negocio/pole-apresentacao-vertical.mp4` e o projeto `docs/negocio/video-hyperframes-vertical/`, ignorado pelo ESLint.

### 2026-12-12 · Vídeo de apresentação, versão 2 (mais movimento)
- **Decisão:** a versão 2 virou a principal: mais movimento, com o carro cruzando a tela, frases que batem, a pista desenhada, o medidor da nota, a carta em 3D, a garagem em carrossel, o pódio com troféus, o calendário e a largada. Ganhou também uma trilha própria, sintetizada.
- **Motivo:** "Queria um pouco mais de Motion, explorando mais a parte visual, queria algo mais impressionante".
- **O que mudou:** foram criados `docs/negocio/pole-apresentacao-v2.mp4` e o projeto `docs/negocio/video-hyperframes-v2/`, ignorado pelo ESLint. Os textos do "O que muda" ficaram mais curtos, para dar tempo de ler.

### 2026-12-12 · Vídeo de apresentação refeito no HyperFrames
- **Decisão:** o vídeo foi refeito no HyperFrames (código aberto, da HeyGen), com o mesmo roteiro, animações GSAP e efeitos sonoros gerados no ffmpeg. Essa versão passa a ser a principal.
- **Motivo:** o dono perguntou "Consegue fazer o vídeo com hyperframes?".
- **O que mudou:** `docs/negocio/pole-apresentacao-hyperframes.mp4` e o projeto editável em `docs/negocio/video-hyperframes/`, ignorado pelo ESLint.

### 2026-12-12 · Vídeo de apresentação para a diretoria
- **Decisão:** um vídeo comercial horizontal, sem som, de 1 min 47 s, com as telas do app em modo demonstração (dados fictícios). A ordem é: o desafio, a ideia, a corrida ao vivo, a nota justa, a carta, a motivação, o gerente, "roda sozinho", o que muda no comercial, por que o Pole e, no fim, a proposta de um GP de teste.
- **Motivo:** o dono pediu "um vídeo de apresentação pra convencer o diretor da empresa a querer utilizar nosso app no setor comercial", com a premissa, o diferencial, a motivação e as melhorias.
- **O que mudou:** foram criados `docs/negocio/pole-apresentacao.mp4`, o quadro de cenas e o roteiro com a narração sugerida, em `docs/negocio/video-apresentacao.md`. O vídeo não promete números porque ainda não há resultado medido. Ele foi montado com Playwright e ffmpeg, sem serviço pago.

### 2026-12-09 · Marca do Pole: direção A, "Grade de largada"
- **Decisão:** a marca é a direção A do manual (`docs/marca/manual-de-marca.html`): o P com a base da haste virando bandeira quadriculada, um quadrado vermelho só; preto, branco e o vermelho largada `#E10600`; Archivo larga (125%) nos títulos e Archivo no texto. A Temporada 90 (direção C) segue só como tema do evento.
- **Motivo:** pediu um manual de identidade "de nível de grandes empresas" a partir das referências (25 quadriculado, GT, Sunday Money); entre A, B e C, respondeu "A." (achou a melhor identidade).
- **O que mudou:** veja `setor-interface/decisoes.md` (2026-12-09 · Rebranding).

### 2026-12-08 · Sem gasto nenhum: as artes continuam no app do Gemini, à mão
- **Decisão:** a API do Gemini, que é paga por imagem, não entra. O dono gera no app do Gemini e manda as imagens, e a Direção recorta e monta.
- **Motivo:** "eu não quero gastar nada com esse projeto".
- **Como aplicar:** não propor serviço pago (API de imagem ou vídeo, plano, crédito) sem o dono pedir. Para aliviar o trabalho dele, cada par sai como um roteiro de mensagens pronto para colar.

### 2026-12-08 · O gerente administra; o dono cuida do design
- **O que o dono disse:** "não vai ser um projeto que eu vou ser organizador; quem vai ser o administrador é o gerente das lojas. Eles que vão determinar regras; eu vou cuidar da parte do design".
- **Consequência:** o app tem que funcionar sem o dono por perto (veja `setor-economia/decisoes.md`).

### 2026-12-08 · O repositório do Cancha Club é só leitura
- **O que o dono disse:** ele abriu `gabhpadilha/peladApp` na sessão só para consulta: "não é para alterar nada que tem lá".
- **Regra:** todas as mudanças e pushes vão para o Pole.
