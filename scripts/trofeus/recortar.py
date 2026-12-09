"""Troféu do Gemini: tira o fundo preto, sem apagar o preto de dentro (plaquinhas, reflexos).

Vira transparência o preto ligado à borda e o preto quase puro preso por dentro. Corta no troféu e salva em WebP.
Na de estatística, também mostra onde fica a plaquinha (em % da imagem final), para o app escrever nela.

Uso:
  python scripts/trofeus/recortar.py docs/eventos/t90/trofeus/ouro.jpg public/trofeus/t90/ouro.webp [altura] [--placa]
"""

import sys

import numpy as np
from PIL import Image
from scipy import ndimage

DARK = 26  # mais escuro que isso pode ser fundo
ENCLOSED = 7  # preto preso por dentro, mais escuro que isso na média, também é fundo


def smooth(lo: float, hi: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    src, out = args[0], args[1]
    height = int(args[2]) if len(args) > 2 else 720
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    light = rgb.max(2)
    labels, _ = ndimage.label(light < DARK)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    background = np.isin(labels, edge[edge > 0])
    # Fundo preso por dentro (entre as alças, dentro da torre, furos da bandeira): preto quase puro.
    # As plaquinhas são pretas também, mas mais claras (média acima de 9), e ficam.
    for index, area in enumerate(ndimage.find_objects(labels), 1):
        part = labels[area] == index
        if part.sum() > 200 and light[area][part].mean() < ENCLOSED:
            background[area] |= part
    alpha = np.where(background, smooth(6, DARK, light), 1.0)
    color = np.clip(rgb / np.maximum(alpha[..., None], 1e-3), 0, 255)
    color = np.where(alpha[..., None] > 0.98, rgb, color)
    rgba = np.dstack([color, alpha * 255]).astype(np.uint8)
    solid, _ = ndimage.label(alpha > 0.5)
    sizes = np.bincount(solid.ravel())
    sizes[0] = 0
    ys, xs = np.where(solid == sizes.argmax())  # só o troféu: ignora pontinhos soltos no fundo
    pad = 6
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, rgb.shape[1]), min(ys.max() + pad, rgb.shape[0]))
    crop = Image.fromarray(rgba, "RGBA").crop(box)
    width = round(crop.width * height / crop.height)
    crop.resize((width, height), Image.LANCZOS).save(out, "WEBP", quality=88, method=6)
    print(f"{out}: {width}x{height}, proporção {crop.width / crop.height:.4f}")
    if "--placa" in sys.argv:
        x0, y0, x1, y1 = box
        inner = (~background) & (light < 30)
        inner[: (y0 + y1) // 2] = False
        labels2, n = ndimage.label(inner)
        sizes = ndimage.sum(inner, labels2, range(1, n + 1))
        biggest = labels2 == (int(np.argmax(sizes)) + 1)
        py, px = np.where(biggest)
        w, h = x1 - x0, y1 - y0
        print(
            f"placa: left {(px.min() - x0) / w:.4f} top {(py.min() - y0) / h:.4f} "
            f"width {(px.max() - px.min()) / w:.4f} height {(py.max() - py.min()) / h:.4f}"
        )


if __name__ == "__main__":
    main()
