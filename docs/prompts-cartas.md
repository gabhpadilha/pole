# Prompts do Gemini: cartas épicas e lendárias

Receita copiada do padrão aprovado no Cancha Club (`gabhpadilha/peladApp`, `.claude/skills/setor-cartas/receitas.md`), ajustada para a carta do Pole. Primeira leva: a edição de dezembro, **Bandeirada de Natal** (`lib/skins.ts`): épica **Trenó Turbo** e lendária **Bandeirada de Ouro**.

## Como gerar (vale para todas)

- **Uma camada por mensagem**, sempre anexando o gabarito `docs/cartas/gabarito-5x8.png` e, a partir da 2ª mensagem, a peça anterior (para manter material, luz e cores).
- Ordem: **moldura → fundo →** (só na lendária) **peças soltas**.
- A IA gera só a arte. Nome, nota, número, tier, foto e o carro são do app. Então: **sem texto, sem números, sem pessoa e sem carro** na arte.
- **Fundo da imagem preto puro**, sem contorno branco e sem xadrez de transparência: o app tira o preto pelo brilho. Por isso a peça tem que ser **bem iluminada**; metal muito escuro some.
- Formato do Pole: carta **5 : 8,3** com cantos arredondados (o gabarito), ocupando ~70% da largura de uma imagem 2:3, centralizada. Nunca escudo, ponta ou entalhe: só o nosso retângulo.
- Nada de marca, logo, montadora, equipe ou piloto reais, nem rosto ou traje de personagem conhecido.
- Se uma peça vier boa mas com um defeito, peça só a correção ("same image, but…") em vez de gerar de novo.
- Mande as imagens para a Direção. Ela recorta, monta, gera a prévia no celular e espera o seu ok.

### Onde fica cada coisa na carta (para a arte não brigar com o conteúdo)

- Canto de cima à esquerda: a nota grande. Canto de cima à direita: o número de porta.
- Do topo até o meio: a foto do piloto, no centro.
- Um pouco abaixo do meio: a faixa com o nome.
- Último terço: o carro estacionado, que **sai pela borda de baixo**. Por isso o **meio da borda de baixo fica livre e baixo**: nada de enfeite grande ali.

---

## Épica · Trenó Turbo

Ideia: Stock Car anos 90 numa noite de Natal na neve. Cromo escovado, vermelho-cereja, gelo e neon de fliperama (roxo e ciano), com linhas de fita VHS. O elemento da carta é o **turbo**.

### 1. Moldura

```
Using the attached 5:8.3 rounded-rectangle template, create ONLY the card frame, perfectly centered, the card occupying about 70% of the image width, on a pure black (#000000) background. Thin frame (about 3% of the card width) in brushed chrome with a candy-apple red enamel inlay, and a thinner inner chrome line; a continuous, thin, symmetric neon tube just outside the frame, magenta fading to cyan, like a 90s arcade sign. 3D ornaments OUTSIDE the frame: on both upper corners, a polished chrome turbocharger snail with tiny ice crystals and frost on it; at the top center, a small chrome intake grille with two glowing blue headlight lenses. Lower corners: small low frost crystals only; the bottom center of the frame stays plain and low. Product-shot studio lighting, crisp reflections, everything brightly lit, no dark areas. The inside of the frame is pure black and empty. No text, no numbers, no logos, no people, no cars. Rounded rectangle only, no shield shape, no notches.
```

### 2. Fundo

```
Using the attached template and the attached frame for color and lighting, create ONLY the card background: the 5:8.3 rounded-rectangle card filled edge to edge with art, no frame, no border, no white outline, centered on a pure black (#000000) background, the card occupying about 70% of the image width. Scene: a night race track in falling snow, seen from low, with 90s stock car racing vibes: diagonal livery stripes in candy red and white sweeping across the upper half, blurred magenta and cyan neon lights in the distance, snowflakes in depth, a soft VHS scanline texture and slight chromatic aberration. The upper center is calmer and slightly darker (a portrait goes there); the lower third is a wet reflective asphalt floor with snow at the edges, where a toy car will be parked. Rich texture, real 3D depth, not flat illustration, well lit, no pitch-black areas. No text, no numbers, no logos, no people, no cars.
```

---

## Lendária · Bandeirada de Ouro

Ideia: a bandeirada de campeão. Ouro polido e gravado, bandeira quadriculada, pódio com champanhe e confete, pisca-pisca de Natal engastado na moldura. O que a torna lendária (regra do Cancha): **peças 3D por fora, por dentro e por trás** da carta, algumas animadas no app.

### 1. Moldura

```
Using the attached 5:8.3 rounded-rectangle template, create ONLY the card frame, perfectly centered, the card occupying about 70% of the image width, on a pure black (#000000) background. Thin frame (about 3% of the card width) in polished, engraved gold with a fine checkered-flag pattern engraved along its length, and a thinner inner gold line. 3D ornaments OUTSIDE the frame: at the top center, a waving golden checkered flag on a short golden pole, crossed with a second smaller one, with a small golden laurel under them; on both upper corners, golden laurel branches with tiny red and green gem lights set in them like Christmas string lights; on the sides, a few small golden rivets. Lower corners: small low laurel tips only; the bottom center of the frame stays plain and low. Luxurious product-shot studio lighting, crisp specular highlights, everything brightly lit, no dark areas. The inside of the frame is pure black and empty. No text, no numbers, no logos, no people, no cars, no trophies with writing. Rounded rectangle only, no shield shape, no notches.
```

### 2. Fundo

```
Using the attached template and the attached frame for color and lighting, create ONLY the card background: the 5:8.3 rounded-rectangle card filled edge to edge with art, no frame, no border, no white outline, centered on a pure black (#000000) background, the card occupying about 70% of the image width. Scene: a champion's night podium at a racetrack: a golden spray of champagne bursting in a fan from the top, gold and red confetti falling in depth, a giant checkered flag waving softly in the background, warm stadium light bokeh and a few fireworks in gold and red. The upper center is calmer and slightly darker (a portrait goes there); the lower third is a polished dark-gold podium floor with reflections, where a toy car will be parked. Rich texture, real 3D depth, not flat illustration, well lit, no pitch-black areas. No text, no numbers, no logos, no people, no cars.
```

### 3. Peças soltas (cada uma numa mensagem, todas sobre preto puro)

Ficam atrás ou em volta da carta, animadas pelo app (giram ou flutuam devagar).

```
A perfectly circular ring made of golden laurel leaves intertwined with a thin checkered gold band, complete, centered, seen straight on, brightly lit with crisp reflections, on a pure black (#000000) background. No text, no logos.
```

```
Five small golden checkered racing flags of different sizes, each one separate and well spaced, waving in different directions, brightly lit, on a pure black (#000000) background. No text, no logos.
```

```
Six golden champagne droplets and three small gold confetti ribbons, each one separate and well spaced, crisp reflections, brightly lit, on a pure black (#000000) background. No text, no logos.
```

---

## Depois que as imagens chegarem (Direção)

1. Medir a caixa da carta em cada imagem (o Gemini costuma devolver a carta mais comprida; o script corrige a proporção).
2. Tirar o preto pelo brilho (o preto da arte não é 0: descontar o piso de ~15 a 26), moldura opaca na faixa do metal e só luz no neon e no brilho.
3. Montar: fundo por baixo, conteúdo do app, moldura por cima de tudo (o relevo pode cobrir uma letra ou outra), carro por cima da borda de baixo, peças soltas atrás.
4. Prévia no celular (e vídeo se houver animação) e esperar o ok do dono.
