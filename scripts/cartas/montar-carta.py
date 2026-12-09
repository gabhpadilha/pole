"""
Monta as camadas de uma carta épica ou lendária a partir das artes do Gemini.

Uso:
  python scripts/cartas/montar-carta.py <moldura.jpg> <fundo.jpg> <saida-sem-extensao> [faixa-px]

  faixa-px: espessura da borda (do miolo até a borda de fora), em px da arte. Padrão 90;
  meça na arte se a borda for mais fina (a Stock 90 tem 77).

Saídas:
  <saida>-moldura.webp: a moldura com transparência. O miolo (o preto ligado ao centro) sai
    vazio; a faixa de metal em volta do miolo fica sólida; o resto (neon, brilho, enfeites)
    sai pela luz, com a cor desmultiplicada, para não deixar borda escura.
  <saida>-fundo.webp: o cartão do fundo, recortado na caixa da carta.
  E imprime as medidas para `lib/card-art.ts`.
"""

import sys

import numpy as np
from PIL import Image
from scipy import ndimage

FLOOR = 14  # o preto das artes não é 0
BAND = 90  # espessura da faixa de metal (px na arte de 1552 de largura)


def smooth(lo: float, hi: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def frame_layer(path: str, out: str, width: int, BAND: int = BAND) -> dict:
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    light = rgb.max(2)
    low = rgb.min(2)
    saturation = (light - low) / np.maximum(light, 1)

    labels, _ = ndimage.label(light < 40)
    hole = labels == labels[h // 2, w // 2]
    hole = ndimage.binary_opening(hole, iterations=2)
    ys, xs = np.where(hole)
    hole_box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)

    # Faixa de metal concêntrica ao miolo: sólida.
    distance = ndimage.distance_transform_edt(~hole)
    band = (distance > 0) & (distance <= BAND)
    band_alpha = smooth(BAND - 3, BAND, -distance + 2 * BAND - 3)  # rampa curta na borda de fora

    # Fora da faixa: metal (pouco saturado) fica quase sólido; neon e brilho, só luz.
    metal = smooth(FLOOR, 70, light)
    glow = smooth(FLOOR, 150, light)
    alpha = np.where(saturation < 0.35, metal, glow)
    alpha = np.maximum(alpha, np.where(band, band_alpha, 0))
    alpha[hole] = 0
    alpha[distance <= 1.5] = np.maximum(alpha[distance <= 1.5], 0)

    color = np.clip((rgb - FLOOR) / np.maximum(alpha[..., None], 1e-3) + FLOOR, 0, 255)
    color = np.where(alpha[..., None] > 0.98, rgb, color)
    rgba = np.dstack([color, alpha * 255]).astype(np.uint8)

    # Caixa da carta = borda de fora da faixa de metal.
    outer = distance <= BAND
    oy, ox = np.where(outer)
    box = (int(ox.min()), int(oy.min()), int(ox.max()) + 1, int(oy.max()) + 1)

    image = Image.fromarray(rgba, "RGBA")
    image = image.resize((width, round(h * width / w)), Image.LANCZOS)
    image.save(out, "WEBP", quality=86, method=6)
    return {"size": (w, h), "box": box, "hole": hole_box}


def background_layer(path: str, out: str, width: int) -> dict:
    rgb = np.asarray(Image.open(path).convert("RGB"))
    light = rgb.max(2)
    rows = np.where((light > 25).sum(1) > 200)[0]
    cols = np.where((light > 25).sum(0) > 200)[0]
    # Um pouco para dentro, para não pegar o canto arredondado nem a borda clara.
    pad = 24
    box = (int(cols.min()) + pad, int(rows.min()) + pad, int(cols.max()) + 1 - pad, int(rows.max()) + 1 - pad)
    card = Image.fromarray(rgb).crop(box)
    card = card.resize((width, round(card.height * width / card.width)), Image.LANCZOS)
    card.save(out, "WEBP", quality=84, method=6)
    return {"box": box}


if __name__ == "__main__":
    frame_path, background_path, prefix = sys.argv[1:4]
    band = int(sys.argv[4]) if len(sys.argv) > 4 else BAND
    f = frame_layer(frame_path, f"{prefix}-moldura.webp", 820, band)
    b = background_layer(background_path, f"{prefix}-fundo.webp", 640)
    w, h = f["size"]
    x0, y0, x1, y1 = f["box"]
    hx0, hy0, hx1, hy1 = f["hole"]
    bw, bh = x1 - x0, y1 - y0
    print("moldura", f, "fundo", b)
    print(f"aspect: {bw} / {bh}")
    print(f"frame: left {-x0 / bw * 100:.2f}% top {-y0 / bh * 100:.2f}% width {w / bw * 100:.2f}% height {h / bh * 100:.2f}%")
    print(f"hole inset: top {(hy0 - y0) / bh * 100:.2f}% right {(x1 - hx1) / bw * 100:.2f}% bottom {(y1 - hy1) / bh * 100:.2f}% left {(hx0 - x0) / bw * 100:.2f}%")
