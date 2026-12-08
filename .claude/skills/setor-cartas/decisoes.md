# Decisões · Estúdio de cartas

A mais nova em cima. Formato: `### AAAA-MM-DD · título`, depois a decisão, o motivo nas palavras do dono e o que mudou.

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
