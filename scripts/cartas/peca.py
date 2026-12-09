"""Peça solta da lendária (anel que gira atrás da carta): tira o fundo preto do Gemini.

O fundo preto vira transparência; o brilho e o metal ficam. Corta na peça e salva em WebP.

Uso:
  python scripts/cartas/peca.py docs/cartas/t90/<carro>/anel.jpg public/cartas/t90/<carro>-anel.webp [largura]
"""

import sys

import numpy as np
from PIL import Image

FLOOR = 12  # o que é mais escuro que isso é fundo


def smooth(lo: float, hi: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def main() -> None:
    src, out = sys.argv[1], sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    light = rgb.max(2)
    alpha = smooth(FLOOR, 60, light)
    color = np.clip((rgb - FLOOR) / np.maximum(alpha[..., None], 1e-3) + FLOOR, 0, 255)
    color = np.where(alpha[..., None] > 0.98, rgb, color)
    rgba = np.dstack([color, alpha * 255]).astype(np.uint8)
    ys, xs = np.where(alpha > 0.5)
    size = max(xs.max() - xs.min(), ys.max() - ys.min()) + 8
    cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    box = (cx - size // 2, cy - size // 2, cx + size // 2, cy + size // 2)
    image = Image.fromarray(rgba, "RGBA").crop(box).resize((width, width), Image.LANCZOS)
    image.save(out, "WEBP", quality=86, method=6)
    print(f"peça {image.size} de {box}")


if __name__ == "__main__":
    main()
