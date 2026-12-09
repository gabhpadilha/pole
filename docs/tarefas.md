# Lista de tarefas do Pole

Pedidos do dono do app. A mais nova em cima dentro de cada status. Quando uma tarefa começar, carregue o setor dela.

## A fazer (pedido de 2026-12-09)

### 1. Início: slider de novidades e campanhas
- **O que é:** um carrossel no Início com novidades do app, campanhas da loja, eventos do mês etc., igual ao `NewsSlider` do Cancha Club (`peladApp/app/_components/news-slider.tsx`, só leitura).
- **Junto:** revisão geral do Início (`app/page.tsx`).
- **Setor:** Interface.
- **Em aberto:**
  - Quem cria os slides de campanha: o gerente (pela Gestão) ou só o dono do app?
  - O que mais muda no Início além do slider?

### 2. Missões: interruptor do gerente e saem da Box
- **Decidido (2026-12-09):**
  - O gerente tem um **interruptor** em Regras: missões ligadas ou desligadas. **Sem configurar, ficam desligadas** e não aparecem em lugar nenhum.
  - Ligadas, ele escolhe os desafios, a meta de cada um e quantas fichas cada um paga.
  - As missões **saem da Box**.
  - O app pode ser lançado **sem missões** no começo, para ficar simples.
- **Para pensar:** levar as missões para o Início, talvez no lugar do ranking (Top da corrida).
- **Setores:** Economia (missões e fichas), Corrida (tela de Regras) e Interface (Início).
- **Em aberto:** o gerente cria desafios novos ou escolhe de uma lista? Tem teto de fichas por semana?

### 3. Corrida: pista animada no Blender
- **O que é:** a pista fica sempre em movimento. Como a câmera é de cima, a **pista é que se move** e os carros ficam parados, o que dá a sensação de velocidade.
- **Como:**
  1. renderizar no Blender um trecho de pista que emenda sem corte (loop);
  2. exportar leve para o celular (vídeo curto ou imagem que se repete);
  3. a tela só faz o loop correr.
- **Cuidado:** respeitar `prefers-reduced-motion` (pista parada).
- **Setores:** Corrida (tabuleiro) e Estúdio de cartas (tema retrô).
- **Em aberto:**
  - A velocidade muda conforme a posição ou a nota do piloto?
  - Os carros balançam um pouco ou ficam fixos?

### 4. Sala de troféus (galeria)
- **Decidido (2026-12-09):**
  - Página própria, em formato de galeria. Na tela Eu fica só um atalho.
  - **Só aparece o que o piloto ganhou.** Nada apagado nem bloqueado: sem troféu, não aparece nada.
  - Funciona como as **insígnias do Cancha Club**: cada prêmio guardado com o mês em que foi ganho, agrupado por GP. A diferença: **não vai em cima da carta**, fica só na sala de troféus.
  - **Arte de cada troféu feita no Gemini**, personalizada com a campanha ou o evento do mês.
  - **Um troféu para quem for o melhor em cada estatística** no GP. São 6: VOL (carros), ACE (R$ em acessórios), FIN (% financiado), PEN (% com acessório), APC (R$ de acessório por carro) e CON (constância).
  - **Continuam** os troféus de vitória, pódio e recorde da loja (`lib/trophies.ts`), junto com os 6 novos.
  - **Empate numa estatística: todos os empatados ganham.**
- **Setores:** Corrida (quem ganha), Estúdio de cartas (arte do troféu) e Interface (galeria).
- **Próximo passo:** prévia da galeria no tamanho do celular, para o dono aprovar.

### 5. Estatísticas do vendedor (tela gerencial)
- **Decidido (2026-12-09):** tela bem detalhada e gerencial, útil também para o gerente acompanhar cada vendedor.
- **Base:** as estatísticas que formam a nota (as 6 acima, com meta = 70 e recorde da loja = 100, em `lib/score.ts`) e os dados que o gerente informa ao lançar a venda.
- **Não se perdeu:** o extrato da nota e o resumo das estatísticas existem no perfil do piloto (`components/profile/score-statement.tsx` e `stats-summary.tsx`). A tela nova parte deles.
- **Setores:** Interface e Corrida.
- **Em aberto:**
  - Quais números entram além das 6: evolução mês a mês, comparação com a média da loja, o quanto falta para a meta e para o recorde?
  - O gerente vê uma tela com todos os vendedores lado a lado, ou abre um por um?

### 6. Foto do piloto: tirar o fundo igual ao Cancha Club
- **Pedido (2026-12-09):** o recorte da foto fica exatamente no padrão do Cancha, que o dono considera perfeito.
- **Hoje no Pole:** só o remove.bg (`app/api/remove-bg/route.ts`, `components/profile/photo-picker.tsx`). Tem a opção "Tirar o fundo da foto"; se falhar, salva a foto com fundo.
- **Como é no Cancha** (só leitura, `peladApp`; regras em `setor-engenharia/conhecimento-recorte-push-pwa.md` e `setor-interface/conhecimento-foto.md` de lá):
  1. **Servidor, em cascata, tudo grátis:**
     - BiRefNet num Space do Hugging Face com GPU grátis, que também melhora a foto (rosto com GFPGAN, resto com Real-ESRGAN, mistura leve);
     - se falhar, remove.bg no plano grátis (50 por mês);
     - se falhar, MODNet local (`onnxruntime-node`, modelo de 6,6 MB).
  2. **Se a rede falhar,** recorta no próprio celular com o MediaPipe.
  3. **Enquadramento "modelo C":** do peito para cima, ombros na largura toda da carta, borda suavizada (`lib/photo-cutout.ts`).
  4. **Prévia já dentro da carta,** só com a foto sem fundo → "Usar foto". Não existe opção de usar a original. Se tudo falhar: "Não deu para tirar o fundo agora. Confira a conexão e tente de novo."
- **Arquivos para copiar e adaptar:** `lib/photo-cutout.ts`, `lib/hf-matte.ts`, `lib/remove-bg-matte.ts`, `lib/person-matte.ts`, `models/modnet-portrait-q.onnx`, a action `segment-photo.ts`, o `player-photo-uploader.tsx`, `public/mediapipe/`, o `.npmrc` e os ajustes do `next.config.ts`.
- **Setores:** Engenharia (servidor e serviços) e Interface (tela da foto).
- **Em aberto:**
  - **Space do Hugging Face:** usar o mesmo do Cancha ou criar um só do Pole? O mesmo é mais rápido de ligar, mas divide a cota grátis de GPU por dia (5 min).
  - **Enquadramento:** o "modelo C" foi medido para a carta do Cancha. A carta do Pole tem outro formato, então os números do enquadramento precisam de ajuste e de uma prévia.
  - **remove.bg:** desde 1º/12/2026 a remoção passaria para a Leonardo.Ai. Falta conferir se o plano grátis continua.

### 7. Repaginar o Eu e separar em páginas
- **Pedido (2026-12-09):** o Eu de hoje mistura tudo e "está muito feio". Cada parte vira uma página própria, para caprichar em cada uma:
  - **Estatísticas:** a vitrine do piloto. A carta bonita, com a foto, os números e o carro dele, e as estatísticas detalhadas (tarefa 5).
  - **Sala de troféus:** a galeria (tarefa 4).
  - **Garagem:** os carros (já existe em `/garagem`).
  - **Eu:** só configuração. Trocar foto, trocar senha e o que mais for de conta.
- **Junta com:** tarefas 4, 5 e 6 (a foto fica no Eu).
- **Setor:** Interface.
- **Decidido (2026-12-09): igual ao Cancha Club.**
  - No Início, um card **"Minha carta"** mostra a carta atual do piloto como está, com os números principais.
  - Dentro desse card ficam os atalhos **Estatísticas** e **Troféus**. No Cancha são os botões "Desempenho" e "Coleção N", do `MyCardSummary` (`peladApp`, só leitura).
  - A barra de baixo continua com 5 abas (Início, Corrida, Box, Garagem, Eu), sem aba nova.
- **Em aberto:** ver as estatísticas e os troféus de um colega continua possível pela classificação?

## Feito

- **2026-12-09 · Conquistas apagadas.** Saíram as conquistas de bronze, prata e ouro (`lib/badges.ts`, `badge-room`, `badge-emblem`) e a seção "Troféus" do perfil, que só mostrava elas. O dono não tinha pedido. A meta de 12 carros foi para `lib/default-settings.ts`.
