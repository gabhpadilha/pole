# Design System · Pole

Decisões visuais que valem para toda tela. Os tokens ficam no bloco `@theme` de `app/globals.css`. As decisões de cada assunto ficam no setor (`setor-interface`, `setor-cartas`).

## Direção visual

- **Só tema escuro.** Fundo grafite quase preto (`night`, `surface-1`, `surface-2`) e acento vermelho de zebra de pista (`kerb-red`).
- **A zebra** (`zebra`: vermelho e branco em diagonal) é o motivo do Pole. Use só em destaques: o card do GP no Início, o carro na pista e os avisos de conquista.
- **Ouro, prata e bronze só no pódio.** Verde (`gain`) para quem subiu e rosa-claro (`danger`) para erro ou queda.
- **Cor do piloto:** 20 cores em `components/livery.ts`. É a única cor viva fora do pódio e vai na carta, no carro e no número.
- **Tema futuro:** Stock Car retrô anos 90 / VHS (`setor-cartas/decisoes.md`). Quando for aplicado, a paleta e as fontes mudam aqui.

## Tipografia

- **`race`:** Anybody itálica, larga e pesada. Títulos e números grandes.
- **Corpo:** Barlow.
- **`font-script`:** Yellowtail. Só a assinatura do primeiro nome na carta.
- **Piso de 12 px** em texto que o usuário precisa ler. Números em `tabular-nums`.

## Base de usabilidade

- **Toque:** área de pelo menos 44 px (`h-11`), e a barra de baixo com 64 px.
- **Foco:** anel visível e `prefers-reduced-motion` respeitado (em `globals.css`).
- **Sem rolagem lateral.**
- **Erros sem termos técnicos,** dizendo o que fazer ("Confira a conexão", "Tente outra foto").
- **Vocabulário:**
  - GP (o mês);
  - nota do mês (decide o pódio);
  - nota geral (a da carta);
  - piloto ou vendedor;
  - carta (nunca "cartinha");
  - tier (Rua, Pista, Elite);
  - Gestão (só o gerente).
- **Telas não explicam regra:** a explicação vai para `/como-funciona`.
