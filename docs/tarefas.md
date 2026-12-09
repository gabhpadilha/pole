# Lista de tarefas do Pole

Pedidos do dono do app. A mais nova em cima dentro de cada status. Quando uma tarefa começar, carregue o setor dela.

## A fazer (pedido de 2026-12-09)

Nada no momento. Pendências que dependem do dono estão no fim de cada item de "Feito".

## Feito

- **2026-12-10 · Estatísticas do chefe.** `/chefe` com o GP de agora da equipe, a nota da equipe GP a GP, a tabela GP a GP e os totais da loja.

- **2026-12-10 · Troféus da Temporada 90 (fim da tarefa 4).** 5 artes do Gemini na sala de troféus. Próximos eventos: um roteiro novo no tema de cada um.

- **2026-12-10 · Pista animada (tarefa 3, no código em vez do Blender).** Tabuleiro em movimento em `app/gp/_components/race-board.tsx`: grama, brita e barreira de pneus nas curvas, arquibancada com flashes, refletores; faixa do meio, riscos de velocidade e zebras correm; carros tremem e deixam rastro; cada piloto aparece com a skin ativa (o hatch sem skin). Movimento reduzido deixa a pista parada.

- **2026-12-10 · Chefe de equipe (tarefa 8).** O gerente tem carta (nota da equipe), carro, Box e Garagem; ganha fichas pela equipe (2 por carro; no fim do GP +20 por vendedor na meta, +100 pela meta da loja, +100 por recorde). Migration `20261210200000_chefe_de_equipe.sql`.

- **2026-12-10 · Foto do piloto igual ao Cancha (tarefa 6).** Recorte em cascata e grátis (Space do HF do Cancha → remove.bg → MODNet local; MediaPipe no aparelho sem rede), prévia dentro da carta e "Usar foto", enquadramento para a carta do Pole. **Falta:** pôr `HF_SPACE_URL` e `HF_TOKEN` na Vercel do Pole (o dono), conferir com fotos reais de vendedores e ver se o plano grátis do remove.bg continua. Mais tarde: um Space só do Pole.

- **2026-12-10 · Sala de troféus (tarefa 4, sem a arte).** `/vendedores/[id]/trofeus`, no formato da Coleção do Cancha: abas Estatísticas | Troféus, resumo por tipo, último troféu em destaque, galeria com filtros e GPs que abrem e fecham, painel ao tocar. Os 6 troféus de estatística entraram, com o CON. O atalho Troféus do Início abre a sala.

- **2026-12-10 · Eu só com configuração (tarefa 7).** Topo com foto ou iniciais, "Sua foto", "Conta" (senha e sair) e "Atalhos" (Minhas estatísticas, Como funciona, Gestão). A carta e os números ficam em Estatísticas; o atalho no Início é o card "Minha carta". Saiu o `ProfileView`.
- **2026-12-10 · Estatísticas do piloto (tarefa 5).** `/vendedores/[id]` virou a página de Estatísticas (`components/stats/stats-view.tsx`, `lib/seller-stats.ts`): carta grande, GP de agora com cada estatística contra meta e recorde, gráfico da nota GP a GP, comparação com a loja, carreira, "Como sai a nota" e GP a GP. "Cartas de cada GP" saiu daqui (proposta: Sala de troféus). **Depois:** detalhes por venda (modelo, 0 km ou seminovo, tempo em estoque), que pedem uma consulta nova no banco.
- **2026-12-10 · Missões nas mãos do gerente (tarefa 2).** Interruptor em Regras (desligadas por padrão); ele escolhe os desafios, a meta da semana e as fichas de cada um. Migration `20261210130000_missoes_do_gerente.sql` aplicada no Supabase em 2026-12-10, com o ok do dono.
- **2026-12-10 · Início no formato do Cancha (tarefa 1).** Status da corrida, card "Minha carta" com atalhos e missões, slider de novidades e "Na frente". As missões saíram do Box. **Pendente:** arte nova da campanha com os carros lendários (a de hoje é provisória); os atalhos já abrem as Estatísticas e a Sala de troféus.
- **2026-12-09 · Conquistas apagadas.** Saíram as conquistas de bronze, prata e ouro (`lib/badges.ts`, `badge-room`, `badge-emblem`) e a seção "Troféus" do perfil, que só mostrava elas. O dono não tinha pedido. A meta de 12 carros foi para `lib/default-settings.ts`.
