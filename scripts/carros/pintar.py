"""
Recorta o fundo de um carro gerado por IA e troca a pintura pelas cores dos pilotos.

O carro chega com a pintura num tom só (azul, por padrão) sobre fundo cinza-claro liso
(`docs/prompts-carros.md`). Para cada cor de piloto, a pintura troca de cor mantendo a luz
e os reflexos da original; grafismos, rodas, vidros e cromados não mudam.

Como rodar (Pillow e NumPy):
    python pintar.py entrada.png saida/ --nome lendaria --cores e1252f,2ec4e6,f5c542
    python pintar.py entrada.png saida/ --nome lendaria --todas   # só o azul original (o app não pinta mais na cor do piloto)
Saída: <saida>/<nome>-<cor>.webp com fundo transparente, cortada rente ao carro.
O recorte usa o rembg (modelo isnet-general-use, gratuito, roda na máquina: `pip install "rembg[cpu]"`);
sem ele, cai no recorte pela cor do fundo, que só funciona com fundo liso.
"""

import argparse
import json
import colorsys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

def livery_colors() -> list[str]:
    """O app não usa mais a cor do piloto (2026-12-08): o carro fica na pintura original.
    `--todas` gera só a versão no azul original das artes."""
    return ["3b82f6"]


def hex_rgb(value: str) -> np.ndarray:
    return np.array([int(value[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255


def cut_background(rgb: np.ndarray, soft: float = 0.10) -> np.ndarray:
    """Alfa pela distância até a cor do fundo, tirada dos cantos."""
    h, w, _ = rgb.shape
    k = max(4, min(h, w) // 40)
    corners = np.concatenate(
        [rgb[:k, :k].reshape(-1, 3), rgb[:k, -k:].reshape(-1, 3), rgb[-k:, :k].reshape(-1, 3), rgb[-k:, -k:].reshape(-1, 3)]
    )
    bg = np.median(corners, axis=0)
    dist = np.linalg.norm(rgb - bg, axis=2)
    alpha = np.clip((dist - 0.03) / soft, 0, 1)
    # Sombra no chão: escura e sem cor, fica meio transparente em vez de cinza chapado.
    return np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float32) / 255


def cut_with_model(img: Image.Image) -> np.ndarray | None:
    """Recorte por IA local (rembg). Devolve None se o rembg não estiver instalado."""
    try:
        from rembg import new_session, remove
    except ImportError:
        return None
    cut = remove(img, session=new_session("isnet-general-use"))
    return np.asarray(cut.getchannel("A"), dtype=np.float32) / 255


def fill_holes(alpha: np.ndarray, level: float = 0.15) -> np.ndarray:
    """Deixa opaco tudo o que fica por dentro do contorno do carro."""
    from scipy.ndimage import binary_erosion, binary_fill_holes, gaussian_filter

    inside = binary_erosion(binary_fill_holes(alpha > level), iterations=3)
    solid = gaussian_filter(inside.astype(np.float32), 1.0)
    return np.maximum(alpha, solid)


def hsv(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    mx, mn = rgb.max(axis=2), rgb.min(axis=2)
    v = mx
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    return h, s, v


def paint_mask(rgb: np.ndarray, source_hue: float, hue_tol: float = 0.14, min_sat: float = 0.22) -> np.ndarray:
    h, s, v = hsv(rgb)
    dh = np.abs(((h - source_hue + 0.5) % 1) - 0.5)
    hue_w = np.clip(1 - (dh - hue_tol * 0.6) / (hue_tol * 0.4), 0, 1)
    sat_w = np.clip((s - min_sat) / 0.15, 0, 1)
    dark_w = np.clip((v - 0.04) / 0.08, 0, 1)
    mask = hue_w * sat_w * dark_w
    img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(img, dtype=np.float32) / 255


def recolor(rgb: np.ndarray, mask: np.ndarray, target_hex: str) -> np.ndarray:
    """Troca a cor da pintura guardando a luz: a luminância relativa de cada pixel
    multiplica a cor nova; os brilhos fortes viram branco como na original."""
    _, s, v = hsv(rgb)
    painted = mask > 0.5
    ref_v = np.median(v[painted]) if painted.any() else 0.5
    target = hex_rgb(target_hex)
    th, ts, tv = colorsys.rgb_to_hsv(*target)
    light = (v / max(ref_v, 1e-3))[..., None]
    base = target[None, None, :] * light
    # Brilho estourado: mistura com branco onde a original já estava clara e pouco saturada.
    shine = np.clip((v - 0.85) / 0.15, 0, 1) * np.clip((0.5 - s) / 0.5, 0, 1)
    base = base + (1 - base) * shine[..., None]
    # Cores escuras (preto, grafite) e neutras (prata, branco) pedem menos contraste.
    if ts < 0.25:
        gray = (light * tv).clip(0, 1)
        base = base * ts / 0.25 + np.repeat(gray, 3, axis=2) * (1 - ts / 0.25)
    out = rgb * (1 - mask[..., None]) + np.clip(base, 0, 1) * mask[..., None]
    return out


def save_wheels(rgb: np.ndarray, spec: str, factor: float, left: int, top: int, out_dir: Path, name: str) -> None:
    """Recorta cada aro como um disco (não muda de cor) e grava onde ele fica, em % da imagem final,
    para o app girar o disco por cima da roda parada."""
    h, w, _ = rgb.shape
    wheels = []
    for i, item in enumerate(s for s in spec.split(";") if s.strip()):
        x, y, r = (float(v) * factor for v in item.split(","))
        x, y = x - left, y - top
        size = int(round(r * 2))
        box = (int(round(x - r)), int(round(y - r)))
        disc = rgb[max(0, box[1]) : box[1] + size, max(0, box[0]) : box[0] + size]
        yy, xx = np.mgrid[0 : disc.shape[0], 0 : disc.shape[1]]
        dist = np.hypot(xx + 0.5 - r, yy + 0.5 - r)
        alpha = np.clip(r - dist, 0, 1)
        Image.fromarray((np.dstack([disc, alpha]) * 255).astype(np.uint8), "RGBA").save(out_dir / f"{name}-roda-{i}.webp", quality=90)
        wheels.append({"x": round(x / w * 100, 2), "y": round(y / h * 100, 2), "d": round(2 * r / w * 100, 2)})
    (out_dir / f"{name}-rodas.json").write_text(json.dumps({"largura": w, "altura": h, "rodas": wheels}, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("entrada")
    parser.add_argument("saida")
    parser.add_argument("--nome", required=True)
    parser.add_argument("--cores", default="")
    parser.add_argument("--todas", action="store_true")
    parser.add_argument("--tom", type=float, default=None, help="Matiz da pintura original (0 a 1). Padrão: o mais comum na imagem.")
    parser.add_argument("--largura", type=int, default=900)
    parser.add_argument("--mascara", action="store_true", help="Salva também a máscara da pintura, para conferir.")
    parser.add_argument(
        "--fechar",
        action="store_true",
        help="Tapa os buracos que o recorte abre em partes brancas por dentro do carro (placas de número, faixas).",
    )
    parser.add_argument(
        "--rodas",
        default="",
        help='Vista de lado: aros que giram, "x,y,r;x,y,r" em pixels da imagem original (centro e raio do aro).',
    )
    args = parser.parse_args()

    img = Image.open(args.entrada).convert("RGB")
    factor = 1.0
    if img.width > args.largura:
        factor = args.largura / img.width
        img = img.resize((args.largura, round(img.height * factor)), Image.LANCZOS)
    rgb = np.asarray(img, dtype=np.float32) / 255
    alpha = cut_with_model(img)
    if alpha is None:
        alpha = cut_background(rgb)
    if args.fechar:
        alpha = fill_holes(alpha)
    # Corta rente ao carro, com uma margem pequena.
    ys, xs = np.nonzero(alpha > 0.05)
    pad = 8
    top, bottom = max(0, ys.min() - pad), min(rgb.shape[0], ys.max() + pad + 1)
    left, right = max(0, xs.min() - pad), min(rgb.shape[1], xs.max() + pad + 1)
    rgb, alpha = rgb[top:bottom, left:right], alpha[top:bottom, left:right]

    h, s, v = hsv(rgb)
    if args.tom is None:
        strong = (s > 0.45) & (v > 0.2) & (alpha > 0.9)
        hist, edges = np.histogram(h[strong], bins=36, range=(0, 1))
        source_hue = float((edges[hist.argmax()] + edges[hist.argmax() + 1]) / 2)
    else:
        source_hue = args.tom
    mask = paint_mask(rgb, source_hue) * alpha

    out_dir = Path(args.saida)
    out_dir.mkdir(parents=True, exist_ok=True)
    if args.mascara:
        Image.fromarray((mask * 255).astype(np.uint8)).save(out_dir / f"{args.nome}-mascara.png")

    colors = livery_colors() if args.todas else [c.strip().lstrip("#") for c in args.cores.split(",") if c.strip()]
    for color in colors or ["original"]:
        painted = rgb if color == "original" else recolor(rgb, mask, color)
        rgba = np.dstack([painted, alpha])
        Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").save(out_dir / f"{args.nome}-{color.lower()}.webp", quality=88)
    if args.rodas:
        save_wheels(rgb, args.rodas, factor, left, top, out_dir, args.nome)
    print(f"tom da pintura: {source_hue:.3f}; {len(colors) or 1} imagem(ns) em {out_dir}")


if __name__ == "__main__":
    main()
