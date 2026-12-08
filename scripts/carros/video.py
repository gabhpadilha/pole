"""Transforma o vídeo do carro chegando (Gemini/Veo, fundo cinza liso, câmera parada) em
vídeos com transparência, um por cor de piloto.

Saída: `<saida>/chegada-<hex>.mp4`. O MP4 tem o dobro da altura: em cima a cor, embaixo a
transparência em cinza ("stacked alpha"). O navegador junta as duas metades num canvas
(`components/driving-car.tsx`). Funciona em todo celular, inclusive iPhone, que não toca
WebM com transparência. Também grava `chegada-<hex>.webp`, o último quadro, para o
movimento reduzido.

Uso:
  python scripts/carros/video.py video.mp4 public/carros/lendaria --inicio 0.9 --duracao 3.6 --todas
"""

import argparse
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

from pintar import hsv, livery_colors, paint_mask, recolor


def alpha_of(img: Image.Image, session) -> np.ndarray:
    from rembg import remove

    cut = remove(img, session=session)
    return np.asarray(cut.getchannel("A"), dtype=np.float32) / 255


def defringe(rgb: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Tira o cinza do fundo das bordas: a cor da borda é a mistura do carro com o fundo
    (C = a·F + (1-a)·B); resolve para F. Encolhe de leve a transparência."""
    bg = np.median(rgb[alpha < 0.02], axis=0) if (alpha < 0.02).any() else np.array([0.85, 0.85, 0.85])
    a = np.clip((alpha - 0.08) / 0.92, 0, 1)
    safe = np.maximum(a, 0.15)[..., None]
    fg = np.clip((rgb - (1 - safe) * bg) / safe, 0, 1)
    return np.where(a[..., None] > 0.98, rgb, fg), a


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("saida")
    p.add_argument("--inicio", type=float, default=0.0)
    p.add_argument("--duracao", type=float, default=4.0)
    p.add_argument("--largura", type=int, default=960)
    p.add_argument("--fps", type=int, default=60, help="cria quadros intermediários (o Veo grava a 24)")
    p.add_argument("--tom", type=float, default=None, help="tom da pintura (0-1); sem ele, mede no último quadro")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--cores", nargs="+")
    g.add_argument("--todas", action="store_true")
    args = p.parse_args()

    from rembg import new_session

    out = Path(args.saida)
    out.mkdir(parents=True, exist_ok=True)
    colors = livery_colors() if args.todas else args.cores

    with tempfile.TemporaryDirectory() as tmp:
        tmpd = Path(tmp)
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-ss", str(args.inicio), "-t", str(args.duracao), "-i", args.video,
                "-vf", f"minterpolate=fps={args.fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1",
                str(tmpd / "%03d.png"),
            ],
            check=True,
        )
        paths = sorted(tmpd.glob("*.png"))
        session = new_session("isnet-general-use")
        frames = []
        for path in paths:
            img = Image.open(path).convert("RGB")
            rgb = np.asarray(img, dtype=np.float32) / 255
            fg, a = defringe(rgb, alpha_of(img, session))
            frames.append((fg, a))
            print(f"recorte {path.name}", flush=True)

        # Recorte vertical: a faixa onde o carro aparece em algum quadro (a largura toda,
        # porque ele entra pela borda direita).
        rows = np.where(np.max([a.max(axis=1) for _, a in frames], axis=0) > 0.1)[0]
        top, bottom = max(rows[0] - 6, 0), min(rows[-1] + 7, frames[0][1].shape[0])
        h0, w0 = bottom - top, frames[0][1].shape[1]
        width = args.largura
        height = round(h0 * width / w0 / 2) * 2

        last_rgb = frames[-1][0]
        if args.tom is None:
            h, s, v = hsv(last_rgb)
            body = (frames[-1][1] > 0.9) & (s > 0.35) & (v > 0.15)
            tone = float(np.median(h[body]))
        else:
            tone = args.tom
        print(f"tom da pintura {tone:.3f}", flush=True)

        for hex_ in colors:
            name = hex_.replace("#", "").lower()
            seq = tmpd / name
            seq.mkdir()
            for i, (fg, a) in enumerate(frames):
                fg, a = fg[top:bottom], a[top:bottom]
                mask = paint_mask(fg, tone) * (a > 0.5)
                col = recolor(fg, mask, name) * a[..., None]
                stacked = np.concatenate([col, np.repeat(a[..., None], 3, axis=2)], axis=0)
                im = Image.fromarray((stacked * 255).round().astype(np.uint8)).resize((width, height * 2), Image.LANCZOS)
                im.save(seq / f"{i:03d}.png")
                if i == len(frames) - 1:
                    rgba = np.concatenate([np.clip(col / np.maximum(a[..., None], 1e-3), 0, 1), a[..., None]], axis=2)
                    poster = Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA").resize((width, height), Image.LANCZOS)
                    poster.save(out / f"chegada-{name}.webp", quality=88, method=6)
            subprocess.run(
                [
                    "ffmpeg", "-v", "error", "-y", "-framerate", str(args.fps), "-i", str(seq / "%03d.png"),
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "slow",
                    "-movflags", "+faststart", "-an", str(out / f"chegada-{name}.mp4"),
                ],
                check=True,
            )
            print(f"cor {name}", flush=True)


if __name__ == "__main__":
    main()
