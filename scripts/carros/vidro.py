"""
Troca o cinza do fundo que ficou nos vidros (depois do recorte do `pintar.py`) por vidro fumê.

Uso: python3 scripts/carros/vidro.py <entrada.webp> <saida.webp> '<polígonos em JSON>'
Os polígonos são o contorno de cada vidro, em pixels da imagem, com folga até a borracha
escura. Dentro deles, o que é escuro (banco, borracha) e o que é colorido (santantônio
vermelho) fica; o cinza vira vidro, com transição suave. Os furos do recorte viram vidro.

Polígonos usados no Cupê Grupo A (2026-12-09):
  lado: [[[288,96],[336,30],[446,26],[448,97]],[[464,29],[530,29],[586,88],[586,97],[464,97]]]
  34:   [[[294,51],[446,70],[428,174],[300,152],[240,128],[242,116]],[[460,76],[554,58],[558,142],[470,158],[456,140]],
         [[565,54],[614,48],[652,68],[662,118],[566,128]]]
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

def fix(src, dst, polys, tint=(44, 50, 60)):
    im = Image.open(src).convert("RGBA"); w, h = im.size
    mask = Image.new("L", (w, h), 0); d = ImageDraw.Draw(mask)
    for p in polys: d.polygon([tuple(x) for x in p], fill=255)
    mask = np.array(mask.filter(ImageFilter.GaussianBlur(1.2))).astype(float) / 255
    a = np.array(im).astype(float)
    al = a[..., 3:4] / 255
    T = np.array(tint, float)
    c = a[..., :3] * al + T * (1 - al)  # furos do recorte viram vidro
    L = c.mean(-1); sat = c.max(-1) - c.min(-1)
    wl = np.clip((L - 65) / (175 - 65), 0, 1)
    wn = 1 - np.clip((sat - 25) / 45, 0, 1)
    wgt = (wl * wn)[..., None]
    ys = np.linspace(0, 1, h)[:, None, None]
    glass = T + 14 * (1 - ys) + (L[..., None] - 205) * 0.12
    new = c * (1 - wgt) + glass * wgt
    m = mask[..., None]
    out = a.copy()
    out[..., :3] = a[..., :3] * (1 - m) + new * m
    out[..., 3] = a[..., 3] * (1 - mask) + 255 * mask
    Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGBA").save(dst, quality=92, method=6)

if __name__ == "__main__":
    fix(sys.argv[1], sys.argv[2], json.loads(sys.argv[3]))
