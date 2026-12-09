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

## Feito

- **2026-12-09 · Conquistas apagadas.** Saíram as conquistas de bronze, prata e ouro (`lib/badges.ts`, `badge-room`, `badge-emblem`) e a seção "Troféus" do perfil, que só mostrava elas. O dono não tinha pedido. A meta de 12 carros foi para `lib/default-settings.ts`.
