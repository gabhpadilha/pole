# Renders 3D (Blender) do Pole

Carros e animações pré-renderizados no Blender (módulo Python `bpy`, Cycles em CPU, denoise). O app só mostra a imagem ou toca o vídeo pronto. Mesmo esquema do Cancha Club (`gabhpadilha/peladApp`, `scripts/blender/`).

## Como rodar
```bash
python3 -m venv bv && . bv/bin/activate && pip install bpy pillow   # Blender 5.x como módulo (Python 3.13)
python carrinhos.py -- carro=lendaria cor=e1252f out=/tmp/carro.png rx=600 ry=400 samples=24
```
Argumentos: `carro` (`comum`, `rara`, `epica`, `lendaria`), `cor` (hex da cor do piloto, sem `#`), `out`, `rx`/`ry`, `samples`. Uns 5 a 15 s por carro em 600x400 com 24 amostras.

## Os scripts
- `carrinhos.py` (2026-12-08, teste): carrinho de brinquedo no estilo die-cast, um por raridade, do mais simples ao mais sofisticado. Fundo transparente com sombra no chão. A carroceria sai na cor do piloto.
  - comum: hatch de rua, rodas lisas;
  - rara: hatch preparado, faixa dupla, rabeta, rodas de furos;
  - épica: cupê em cunha, entrada de ar, asa alta, rodas cromadas maiores atrás;
  - lendária: hot rod com motor cromado no capô, escapamentos, asa e rodas douradas enormes atrás.
