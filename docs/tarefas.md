# Lista de tarefas do Pole

Pedidos do dono do app. A mais nova em cima dentro de cada status. Quando uma tarefa começar, carregue o setor dela.

## A fazer (pedido de 2026-12-09)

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
- **Feito (2026-12-10):** a sala, com emblemas provisórios (veja "Feito").
- **Falta:** a arte de cada troféu no Gemini, com a campanha do mês (entra no `TrophyEmblem`). Fica para o fim, junto com o Blender.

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

### 8. Algo específico para o gerente
- **Pedido (2026-12-10):** depois de terminar as tarefas desta lista, criar uma experiência própria para o gerente (hoje ele vê o mesmo Eu, sem a foto).
- **Em aberto:** tudo; conversar com o dono antes.

## Feito

- **2026-12-10 · Sala de troféus (tarefa 4, sem a arte).** `/vendedores/[id]/trofeus`, no formato da Coleção do Cancha: abas Estatísticas | Troféus, resumo por tipo, último troféu em destaque, galeria com filtros e GPs que abrem e fecham, painel ao tocar. Os 6 troféus de estatística entraram, com o CON. O atalho Troféus do Início abre a sala.

- **2026-12-10 · Eu só com configuração (tarefa 7).** Topo com foto ou iniciais, "Sua foto", "Conta" (senha e sair) e "Atalhos" (Minhas estatísticas, Como funciona, Gestão). A carta e os números ficam em Estatísticas; o atalho no Início é o card "Minha carta". Saiu o `ProfileView`.
- **2026-12-10 · Estatísticas do piloto (tarefa 5).** `/vendedores/[id]` virou a página de Estatísticas (`components/stats/stats-view.tsx`, `lib/seller-stats.ts`): carta grande, GP de agora com cada estatística contra meta e recorde, gráfico da nota GP a GP, comparação com a loja, carreira, "Como sai a nota" e GP a GP. "Cartas de cada GP" saiu daqui (proposta: Sala de troféus). **Depois:** detalhes por venda (modelo, 0 km ou seminovo, tempo em estoque), que pedem uma consulta nova no banco.
- **2026-12-10 · Missões nas mãos do gerente (tarefa 2).** Interruptor em Regras (desligadas por padrão); ele escolhe os desafios, a meta da semana e as fichas de cada um. Migration `20261210130000_missoes_do_gerente.sql` aplicada no Supabase em 2026-12-10, com o ok do dono.
- **2026-12-10 · Início no formato do Cancha (tarefa 1).** Status da corrida, card "Minha carta" com atalhos e missões, slider de novidades e "Na frente". As missões saíram do Box. **Pendente:** arte nova da campanha com os carros lendários (a de hoje é provisória); os atalhos já abrem as Estatísticas e a Sala de troféus.
- **2026-12-09 · Conquistas apagadas.** Saíram as conquistas de bronze, prata e ouro (`lib/badges.ts`, `badge-room`, `badge-emblem`) e a seção "Troféus" do perfil, que só mostrava elas. O dono não tinha pedido. A meta de 12 carros foi para `lib/default-settings.ts`.
