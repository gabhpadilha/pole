# Design System · Pole

Decisões visuais que valem para toda tela. Os tokens ficam no bloco `@theme` de `app/globals.css`. As decisões de cada assunto ficam no setor (`setor-interface`, `setor-cartas`).

## Direção visual

- **Marca "Grade de largada"** (aprovada em 2026-12-09). Manual com logo, cores, tipografia e usos: `docs/marca/manual-de-marca.html`. O logo é o componente `components/brand/pole-logo.tsx` (`PoleWordmark`, `PoleSymbol`); nunca escreva "Pole." em texto no lugar dele.
- **Só tema escuro.** Fundo preto puro (`night`), painéis `surface-1` e `surface-2`, texto de apoio `muted`. Um vermelho só (`kerb-red`, `#E10600`), raro de propósito: líder, botão principal e o que está ao vivo.
- **O quadriculado** (`checker`) é o grafismo da marca. Use só em destaques: a faixa no topo dos cartões do GP, a bandeira e os avisos de conquista.
- **Temas de evento** ficam por cima da marca e não mexem nela: a Temporada 90 usa `race-retro` (Anybody itálica) e a `zebra` só nas peças do evento (carta retrô, pacote, banner).
- **Ouro, prata e bronze só no pódio.** Verde (`gain`) para quem subiu e rosa-claro (`danger`) para erro ou queda.
- **Sem cor do piloto** (removida em 2026-12-08). O piloto é reconhecido pela foto, pelo número e pelo nome. A carta usa a cor do tier (`--livery`), os carros ficam na pintura original das artes e as placas de número são brancas com número preto.

## Tipografia

- **`race`:** Archivo larga (125%), reta e pesada (800). Títulos e números grandes.
- **Corpo:** Archivo.
- **`race-retro`:** Anybody itálica, só nas peças do tema Temporada 90.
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
