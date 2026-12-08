# Evento 1 · Temporada 90 (Stock Car anos 90)

Kit do primeiro evento (nomes provisórios, o dono batiza). Processo: skill `linha-de-montagem`. **Carro e carta são uma skin só**: criados separados, tratados como uma coisa só no app.

## A linguagem da plotagem (das referências do dono, 2026-12-08)

As referências são ilustrações de carros de turismo e GT com plotagens clássicas de patrocinador dos anos 80 e 90 (`.claude/skills/setor-cartas/referencias.md`). O que pegamos delas:

- **Blocos de cor grandes**: a carroceria dividida em 2 ou 3 cores fortes, com cortes diagonais e flechas (chevrons) que vão do capô até a traseira.
- **Patrocinador principal na porta e no capô**, com adesivos menores espalhados: para-lama, saia, asa, retrovisor, como um "cluster" de adesivos de apoio.
- **Placa de número** branca na porta e no capô. **Fica vazia**: o número é de cada piloto, não do carro.
- **Detalhes de corrida**: rebites nos para-lamas alargados, tampa de combustível, ganchos de reboque, pneus com letras coloridas na lateral (só o efeito, sem letras legíveis), rodas de várias peças com aro fundo.
- **Paletas clássicas de época** (só as cores, nunca o desenho da marca): vermelho e branco; amarelo, azul-marinho e branco; preto e dourado; verde e azul; azul-royal e branco; preto e vermelho.

**O que NÃO pegamos:** nenhum nome, logo ou mascote de marca real (cigarro, bebida, petróleo, montadora). Patrocínios são **inventados e sem letras legíveis**: formas (estrela, raio, asa, anel, flecha, sol) e barras que lembram logotipos. Os carros das referências são modelos reais; os nossos são **desenho inventado**.

Estilo do Pole continua o de **miniatura de colecionador fotografada** (não a ilustração chapada das referências): verniz brilhante, adesivos com borda levemente saltada, reflexo de estúdio.

## Os 12 pares

| # | Raridade | Carro (forma) | Plotagem |
|---|---|---|---|
| 1 | Comum | **Hatch Clube**: hatch compacto 2 portas de rua, rodas de aço | branco, faixa diagonal vermelha e azul pela lateral, 2 adesivos pequenos |
| 2 | Comum | **Sedã Copa**: sedã quadrado de 4 portas, rodas simples | azul-royal, faixa amarela fina na cintura, placa de número branca na porta |
| 3 | Comum | **Picape de Box**: picape pequena de apoio da equipe | vermelha e branca dividida ao meio, caçamba com pneus de corrida |
| 4 | Rara | **Hatch Turismo**: hatch preparado, para-lamas alargados, aerofólio de teto | amarelo, azul-marinho e branco em blocos, patrocinador grande na porta |
| 5 | Rara | **Cupê Grupo A**: cupê quadrado anos 90, saias e asa baixa | preto com cortes diagonais vermelhos na traseira, rodas brancas |
| 6 | Rara | **Sedã Turismo**: sedã esportivo rebaixado, spoiler dianteiro | azul-royal inteiro, bloco branco de patrocinador na porta, rodas prata |
| 7 | Épica | **Stock 90**: carro de Stock Car (sedã de corrida largo, santantônio, saída lateral) | branco com flechas vermelhas do bico até a porta |
| 8 | Épica | **Turismo Verde**: cupê de turismo largo com asa | degradê de verde para azul com placa branca grande na porta |
| 9 | Épica | **Preto e Ouro**: sedã de corrida baixo e largo | preto brilhante com filetes dourados, rodas douradas |
| 10 | Lendária | **GT Flecha**: protótipo GT de motor central, carroceria larga e rebitada | vermelho e branco em flecha, pneus com letras amarelas |
| 11 | Lendária | **GT Sol**: protótipo GT de motor central, bico longo | metade amarela na frente, metade branca atrás, emblema de sol na porta |
| 12 | Lendária | **GT Marinho**: protótipo GT de capota longa e asa alta | azul-marinho, amarelo e branco em blocos, cluster de adesivos |

Mais o **padrão base**, fora da coleção: o hatch comum azul que já temos, com a carta "Largada".

## Prompts dos carros

Use o prompt-base de `docs/prompts-carros.md` trocando `[MODELO]` e `[PLOTAGEM]` pelas linhas abaixo. Gere a 3/4 primeiro; com ela aprovada, gere a de lado e a de cima.

1. Hatch Clube
   - `[MODELO]` `a small 1990s compact two-door street hatchback, boxy and simple, stock steel wheels with small hubcaps, narrow tires`
   - `[PLOTAGEM]` `glossy white paint with a bold diagonal red and royal-blue stripe sweeping along the side from the front fender to the rear, two small invented sponsor decals made only of simple shapes`
2. Sedã Copa
   - `[MODELO]` `a boxy 1990s four-door sedan with simple five-spoke wheels, slightly lowered`
   - `[PLOTAGEM]` `glossy royal-blue paint with a thin yellow waistline stripe, a blank white rounded number panel on the front door, a few small shape-only sponsor decals`
3. Picape de Box
   - `[MODELO]` `a small 1990s pickup truck used by a race team, with two spare racing tires in the bed and a light bar`
   - `[PLOTAGEM]` `split livery: red on the front half and white on the rear half with a sharp diagonal cut, small shape-only team decals on the doors`
4. Hatch Turismo
   - `[MODELO]` `a 1990s touring-car hatchback with bolted-on wide fender flares, roof spoiler, front splitter, deep-dish multi-piece wheels, visible roll cage`
   - `[PLOTAGEM]` `color-blocked livery in yellow, navy blue and white with diagonal cuts, a large invented sponsor block on the door made of shapes and bars, a cluster of small contingency decals on the fenders, blank white number panel`
5. Cupê Grupo A
   - `[MODELO]` `a boxy 1990s Group A touring coupe with side skirts, low rear wing, white multi-spoke wheels`
   - `[PLOTAGEM]` `glossy black paint with sharp red diagonal slashes over the rear half, small shape-only sponsor decals, blank white number panel on the door`
6. Sedã Turismo
   - `[MODELO]` `a lowered 1990s sports sedan with front spoiler, silver mesh wheels, tow hook`
   - `[PLOTAGEM]` `solid glossy royal-blue paint with a big white sponsor block across the door made of invented shapes, thin red pinstripe, small decals on the bumper`
7. Stock 90
   - `[MODELO]` `a 1990s stock car racing sedan with a wide aggressive body, roll cage, side exit exhaust, flat hood with pins, deep-dish racing wheels`
   - `[PLOTAGEM]` `glossy white paint with large red chevron arrows from the nose to the doors, a cluster of invented shape-only sponsor decals, blank white number panels on the door and roof`
8. Turismo Verde
   - `[MODELO]` `a wide 1990s touring coupe with a tall rear wing, fender flares and center-lock wheels`
   - `[PLOTAGEM]` `pearlescent paint fading from green at the front to blue at the rear, a big blank white number panel on the door, small shape-only sponsor decals`
9. Preto e Ouro
   - `[MODELO]` `a low and wide 1990s race sedan with a front splitter, roll cage and gold multi-spoke wheels`
   - `[PLOTAGEM]` `deep glossy black paint with fine gold pinstripes and gold accent lines along the body, gold invented crest decal on the door made only of shapes, blank gold-bordered number panel`
10. GT Flecha
    - `[MODELO]` `an original mid-engine 1990s GT race prototype, very wide riveted fender flares, low roof, rear wing, deep-dish wheels with yellow sidewall lettering effect (no readable letters)`
    - `[PLOTAGEM]` `glossy red and white livery with sharp arrow-shaped cuts, a cluster of invented shape-only sponsor decals, blank white number panel`
11. GT Sol
    - `[MODELO]` `an original mid-engine 1990s GT race prototype with a long low nose, wide body and chrome deep-dish wheels`
    - `[PLOTAGEM]` `yellow front half and white rear half with a clean diagonal split, an invented sun-burst emblem on the door made only of shapes, thin red pinstripe, blank number panel`
12. GT Marinho
    - `[MODELO]` `an original long-tail 1990s GT race car with a tall rear wing, wide riveted body and gold center-lock wheels`
    - `[PLOTAGEM]` `color-blocked navy blue, yellow and white livery with sweeping diagonal cuts, a large invented sponsor block on the door made of shapes, a cluster of small contingency decals, blank white number panel`

## Cartas (depois dos carros)

- Comuns e raras em código, com a paleta e um grafismo do carro (faixa, bloco, flecha).
- Épicas e lendárias no Gemini (`docs/prompts-cartas.md`), anexando a foto do carro aprovado.
- Troféu do mês: um, no tema (Gemini).
