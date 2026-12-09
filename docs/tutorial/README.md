# Tutorial do Pole

Material de treinamento para a loja, feito em 2026-12-09 com prints do protótipo (dados fictícios, "hoje" = 18/12/2026).

| Arquivo | Para quem | O que é |
|---|---|---|
| `guia-do-gerente.pdf` | gerente | 19 páginas, 12 capítulos: equipe, regras da nota (com conta de exemplo), fichas, prêmios, missões, lançar e importar vendas, acompanhar, encerrar o GP, rotina do mês, perguntas |
| `guia-do-vendedor.pdf` | vendedores | 12 páginas, 9 capítulos: foto, Início, corrida, carta, fichas e Box, garagem, fim do GP, perguntas |
| `video-gerente.mp4` | gerente | 21min, vertical (1080×1920, formato de celular), legendado, sem narração |
| `video-vendedor.mp4` | vendedores | 10min30, vertical (1080×1920), legendado, sem narração |

## Como refazer (quando o app mudar)

Os geradores estão em `fonte/`. Com o app rodando em modo demonstração (`npm run build && npx next start -p 3100`):
- **PDF:** `build.py`, `gerente.py` e `vendedor.py` montam o HTML a partir dos prints; `topdf.js` gera o PDF com o Chromium do Playwright.
- **Vídeo:** copie `stage.html` para `public/_stage.html` (não commitar), rode `node rec.js gerente v` e `node rec.js vendedor v` (`h` grava na horizontal; o vídeo grava em tempo real) e converta com `ffmpeg -i X.webm -c:v libx264 -pix_fmt yuv420p -crf 20 X.mp4`. As cenas ficam em `scenes2-*.js` (o tempo de cada uma sai do tamanho do texto).

## Guia de identidade visual

O PDF fica em `docs/marca/guia-de-identidade-visual.pdf` (16 páginas, só a direção A aprovada). Para refazer: `fonte/marca-capturas.js` tira as peças do `docs/marca/manual-de-marca.html`, e `fonte/marca.py` monta o HTML com os helpers de `build.py`; depois `topdf.js guia-de-identidade-visual`.
