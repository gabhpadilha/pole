# Prompts do Gemini: cartas épicas e lendárias

Receita copiada do padrão aprovado no Cancha Club (`gabhpadilha/peladApp`, `.claude/skills/setor-cartas/receitas.md`), ajustada para a carta do Pole.

**Primeiro evento: Stock Car anos 90** (pedido do dono em 2026-12-08). Todas as cartas do evento seguem o mesmo tema. Os nomes são provisórios, até o dono batizar:
- evento **Temporada 90**;
- épica **Faixa de Patrocínio**;
- lendária **Campeão de 95**.

A primeira tentativa (Trenó Turbo, de Natal) foi recusada, porque os enfeites presos na borda (turbos, grade com faróis, neon duplo) ficaram ruins. Veja `.claude/skills/setor-cartas/recusados.md`.

## Como gerar (vale para todas)

- **Passo 1: a carta inteira, para escolher o estilo.** Antes das camadas, gere 2 ou 3 versões da carta pronta com o prompt de conceito. Escolha uma e mande para a Direção. É só referência de estilo: os textos dela não entram no app.
- **Passo 2: uma camada por mensagem**, na ordem moldura → fundo → (só na lendária) peças soltas. Sempre anexe o gabarito `docs/cartas/gabarito-5x8.png` e o conceito escolhido; a partir da 2ª mensagem, anexe também a peça anterior, para manter material, luz e cores.
- A IA gera só a arte. Nome, nota, stats, foto e o carro são do app. Então, nas camadas: **sem texto, sem números, sem pessoa e sem carro**.
- **Fundo da imagem preto puro**, sem contorno branco e sem xadrez de transparência: o app tira o preto pelo brilho. Por isso a peça tem que ser **bem iluminada**; metal muito escuro some.
- Formato do Pole: carta **5 : 8,3** com cantos arredondados (o gabarito), centralizada. Nunca escudo, ponta ou entalhe: só o nosso retângulo.
- **Borda limpa.** Nada de objeto preso na borda (turbo, grade, farol, peça de motor). Na épica, o estilo está no material e na pintura da borda. Na lendária, os enfeites 3D ficam no topo e por trás da carta, sem poluir as laterais.
- Nada de marca, logo, montadora, equipe ou piloto reais, nem rosto ou traje de personagem conhecido. Patrocínios só inventados e **sem letras legíveis** (formas, faixas, estrelas, números de largada genéricos ficam de fora também).
- Se uma peça vier boa mas com um defeito, peça só a correção ("same image, but…") em vez de gerar de novo.
- Mande as imagens para a Direção. Ela recorta, monta, gera a prévia no celular e espera o seu ok.

### Onde fica cada coisa na carta (para a arte não brigar com o conteúdo)

- Canto de cima à direita: a nota geral grande, com "GERAL" embaixo.
- Lateral direita, do alto até o meio: a coluna das stats (CAR, ACE, F&I).
- Centro: a foto do piloto, grande, e o número de corrida enorme e apagado atrás dele.
- Embaixo: o sobrenome enorme, com o primeiro nome em letra cursiva dourada por cima.
- O carro estaciona **na frente da carta**, saindo por baixo da moldura. Por isso o **meio da borda de baixo fica livre e baixo**.

---

## Paleta e clima do evento Temporada 90

Stock Car dos anos 90 visto numa transmissão de TV gravada em fita VHS:
- **Cores:** branco de fibra de vidro, verde-água, magenta, roxo, amarelo e preto, com cromo.
- **Pintura:** faixas diagonais largas de pintura de corrida, com patrocínios inventados só em formas, sem letras.
- **Ambiente:** grama do autódromo, arquibancada e pôr do sol.
- **Textura de fita:** grão, linhas de varredura e um leve borrão de cor nas bordas (aberração cromática).

## 1. Conceito da carta inteira (gere 2 ou 3, para escolher)

Troque `[EPIC]`/`[LEGENDARY]` pela linha da raridade logo abaixo.

```
A premium collectible racing trading card, vertical 5:8.3 rounded rectangle, centered on a pure black background, the card occupying about 70% of the image width. Theme: 1990s stock car racing seen on a VHS broadcast: bold diagonal livery stripes in teal, magenta, purple and yellow on white fiberglass, chrome trim, sunset racetrack, VHS grain, scanlines and slight chromatic aberration. Card layout: a big overall rating number at the top right with a small label under it, a slim vertical stats column on the right side with three short labels and numbers, a large driver portrait silhouette in the center with a huge faded race number behind it, and a very large surname across the bottom with a gold handwritten first name over it. Clean frame, no objects attached to the sides, the bottom center of the frame low and plain. [EPIC] No real brands, no logos, no readable sponsor text, no real people.
```

- `[EPIC]`: `Epic rarity: the frame is a thin band of glossy white fiberglass race-car bodywork painted with sweeping teal, magenta and purple livery stripes that wrap around the card, with a polished chrome trim line inside and a soft magenta glow.`
- `[LEGENDARY]`: `Legendary rarity: the frame is polished chrome and gold with a fine checkered band, a golden winged steering-wheel crest at the top center, a large golden laurel ring rotating behind the card, and gold confetti and small checkered flags floating around it.`

---

## Épica · Faixa de Patrocínio (camadas)

### 2. Moldura

```
Using the attached 5:8.3 rounded-rectangle template and the attached card concept for style, create ONLY the card frame, perfectly centered, the card occupying about 70% of the image width, on a pure black (#000000) background. Thin frame (about 3.5% of the card width) shaped like a band of glossy white fiberglass race-car bodywork, painted with sweeping diagonal 1990s livery stripes in teal, magenta and purple that wrap continuously around the card, with a thin polished chrome trim line on the inner edge and a soft, even magenta glow just outside. Clean and elegant: nothing attached to the frame, no objects, no ornaments sticking out; the bottom center stays plain and low. Studio product lighting, glossy clear-coat reflections, everything brightly lit, no dark areas. The inside of the frame is pure black and empty. No text, no numbers, no logos, no people, no cars. Rounded rectangle only, no shield shape, no notches.
```

### 3. Fundo

```
Using the attached template and the attached frame for color and lighting, create ONLY the card background: the 5:8.3 rounded-rectangle card filled edge to edge with art, no frame, no border, no white outline, centered on a pure black (#000000) background, the card occupying about 70% of the image width. Scene: a 1990s stock car oval at sunset seen on a VHS broadcast: a grandstand and pit wall in soft focus, a purple and orange sunset sky, big diagonal livery stripes in teal, magenta and yellow sweeping across the upper part like a TV graphic, VHS grain, scanlines and slight chromatic aberration on the edges. The upper center is calmer (a portrait goes there); the bottom is asphalt with a white and red kerb. Rich texture, real depth, not flat illustration, well lit, no pitch-black areas. No text, no numbers, no logos, no people, no cars.
```

---

## Lendária · Campeão de 95 (camadas)

O que a torna lendária (regra do Cancha): **peças 3D por cima e por trás** da carta, algumas animadas no app. Aqui elas ficam no topo e atrás, nunca presas nas laterais.

### 2. Moldura

```
Using the attached 5:8.3 rounded-rectangle template and the attached card concept for style, create ONLY the card frame, perfectly centered, the card occupying about 70% of the image width, on a pure black (#000000) background. Thin frame (about 3.5% of the card width) in polished chrome with a fine gold checkered band inlaid along its length and a thin gold line on the inner edge. At the top center only, a golden winged steering-wheel crest in high-detail 3D, small and elegant, sitting on the frame. The sides and corners stay clean, with nothing attached; the bottom center stays plain and low. Luxurious studio product lighting, crisp specular highlights, everything brightly lit, no dark areas. The inside of the frame is pure black and empty. No text, no numbers, no logos, no people, no cars. Rounded rectangle only, no shield shape, no notches.
```

### 3. Fundo

```
Using the attached template and the attached frame for color and lighting, create ONLY the card background: the 5:8.3 rounded-rectangle card filled edge to edge with art, no frame, no border, no white outline, centered on a pure black (#000000) background, the card occupying about 70% of the image width. Scene: a 1990s stock car victory celebration seen on a VHS camcorder: a golden spray of champagne in a fan from the top, gold and teal confetti in depth, a giant checkered flag waving softly behind, warm sunset light and stadium bokeh, VHS grain, scanlines and slight chromatic aberration on the edges. The upper center is calmer (a portrait goes there); the bottom is a dark polished podium floor. Rich texture, real depth, not flat illustration, well lit, no pitch-black areas. No text, no numbers, no logos, no people, no cars.
```

### 4. Peças soltas (cada uma numa mensagem, todas sobre preto puro)

Ficam atrás ou em volta da carta, animadas pelo app (giram ou flutuam devagar).

```
A perfectly circular ring of golden laurel leaves intertwined with a thin chrome and gold checkered band, complete, centered, seen straight on, brightly lit with crisp reflections, on a pure black (#000000) background. No text, no logos.
```

```
Five small chrome-and-gold checkered racing flags of different sizes, each one separate and well spaced, waving in different directions, brightly lit, on a pure black (#000000) background. No text, no logos.
```

```
Eight pieces of gold and teal metallic confetti and four golden champagne droplets, each one separate and well spaced, crisp reflections, brightly lit, on a pure black (#000000) background. No text, no logos.
```

---

## Depois que as imagens chegarem (Direção)

1. Medir a caixa da carta em cada imagem (o Gemini costuma devolver a carta mais comprida; o script corrige a proporção).
2. Tirar o preto pelo brilho (o preto da arte não é 0: descontar o piso de ~15 a 26), moldura opaca na faixa do metal e só luz no neon e no brilho.
3. Montar: fundo por baixo, conteúdo do app, moldura por cima de tudo (o relevo pode cobrir uma letra ou outra), carro por cima da borda de baixo, peças soltas atrás.
4. Prévia no celular (e vídeo se houver animação) e esperar o ok do dono.
