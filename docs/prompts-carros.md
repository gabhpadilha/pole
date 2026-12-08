# Prompts dos carros (Gemini)

Carros no nível de miniatura de colecionador (referências do dono, 2026-12-08: `setor-cartas/referencias.md`). A IA gera só o carro. O código recorta o fundo e troca a cor da pintura para as 20 cores dos pilotos.

## Regras
- **Desenho inventado.** Nada de marca, logo, nome ou formato reconhecível de carro real. As referências servem só para o estilo.
- **Pintura sempre azul na geração.** É a única coisa azul da imagem, para o script achar a pintura (hoje o app usa o carro na pintura original, sem cor do piloto). Grafismos só em preto, branco e prata; rodas cromadas, prata ou douradas.
- **Mesmo ângulo, mesma luz, mesmo fundo** em todos os carros (prompt-base abaixo). Só muda o trecho da raridade.
- **Duas vistas por carro:**
  - 3/4 de frente: abertura de pacote, garagem e carta;
  - de cima: o carrinho na pista do GP, gerada a partir da primeira imagem.
- Primeiro um carro só (o lendário), até o dono aprovar. Depois os outros.

## Prompt-base (3/4 de frente)
```
Macro product photograph of a 1:64 scale die-cast collector toy car of an ORIGINAL fictional design, not based on any real car brand or model. No logos, no text, no letters, no numbers, no brand names, no license plates.
Three-quarter front view from the left, camera slightly above the car's roof height, 100mm macro lens, the whole car visible and centered with empty margin around it.
Paint: deep glossy candy-metallic BLUE spectraflame finish; the paint is the only blue thing in the image. Livery graphics only in black, white and silver.
High detail like a premium collector model: sharp panel lines, door seams, tiny headlights and taillights with clear lenses, see-through windows showing a black interior with seats and a roll cage, real rubber tires with multi-piece deep-dish wheels.
Lighting: soft studio softbox from above-left, crisp long reflections on the paint, soft contact shadow under the car.
Background: plain seamless neutral light-gray studio backdrop, nothing else in the frame.
Photorealistic, entire car in sharp focus, square 1:1.
[RARIDADE]
```

## Trecho de cada raridade (entra no lugar de `[RARIDADE]`)
- **Comum:** `The car is a simple compact street hatchback: stock steel wheels with small hubcaps, narrow tires, clean body with one thin black side stripe.`
- **Rara:** `The car is a tuned street sports coupe: lowered stance, small ducktail spoiler, five-spoke silver wheels, black and white racing stripes over the hood and roof.`
- **Épica:** `The car is a widebody touring race car: bolted-on fender flares, front splitter, side skirts, tall rear wing on struts, chrome mesh wheels, abstract black and white livery shapes along the sides.`
- **Lendária:** `The car is a fantasy hypercar prototype: exposed chrome engine with velocity stacks behind the cockpit, side exhaust pipes, aggressive carbon aero, bubble canopy, gold deep-dish five-spoke wheels with polished lips, sharp white and black geometric livery graphics.`

## Vista de cima (mandar junto a imagem aprovada)
```
The exact same car as in the attached image, same design, paint, wheels and graphics, now seen from directly above: top-down orthographic view, nose pointing up, centered with empty margin. Plain seamless neutral light-gray backdrop, soft shadow. No text, no logos. Square 1:1.
```

## Depois de gerar
`scripts/carros/pintar.py` recorta o fundo e gera uma imagem por cor de piloto (`--todas` faz as 20). Testado em 2026-12-08 numa foto de referência: a pintura troca de cor e mantém os reflexos, e grafismos, rodas e vidros não mudam. Precisa de Pillow e NumPy.

## Vídeo da chegada (Gemini/Veo)

**Use o fundo cinza claro, não o verde de croma** (testado em 2026-12-08): o carro de miniatura é brilhante e reflete o verde; prata, cromado, vidro e asa de carbono ficam parecidos com o fundo e somem no recorte. O cinza reflete como estúdio de verdade. O vídeo precisa **começar vazio** (1 s só de fundo, antes de o carro entrar), sem corte de cena: o script usa esse fundo vazio para recortar.

Anexar a vista de lado do carro (pintura azul). Depois: `python scripts/carros/video.py <video.mp4> public/carros/<raridade> --inicio <s> --duracao 3.6` (o início é quando o carro entra pela direita) e pôr `arrivalAspect` em `lib/car-art.ts`.

```
Animate the attached car exactly as it is: same design, same blue paint, same wheels and graphics, no changes to the car. Static locked-off camera at wheel height, pure side view, no camera movement, no zoom. The car drives in fast from the right edge of the frame, the wheels visibly rolling, brakes hard in the center of the frame with the nose dipping and the suspension compressing, then settles and sits idling with a subtle engine vibration. The shot starts on the empty backdrop for one full second before the car appears; one continuous shot, no cuts. Plain seamless neutral light-gray matte studio backdrop and floor, soft diffuse lighting, soft shadow under the car, no other objects, no text, no logos. 16:9.
```
