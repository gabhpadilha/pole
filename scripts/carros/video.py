"""Transforma o vídeo do carro chegando (Gemini/Veo, fundo cinza liso, câmera parada) num
vídeo com transparência, na cor original do carro.

O começo do vídeo, antes de o carro entrar, é o fundo vazio. Com ele o recorte:
- tira a mistura com o fundo nas bordas, pixel a pixel (sem halo cinza);
- escurece o vidro, por onde se via o cinza do estúdio;
- guarda a sombra real do carro no chão, como sombra semitransparente.

Saída em `<saida>/`:
- `chegada.mp4`: o dobro da altura, com a cor em cima e a transparência (em cinza) embaixo
  ("stacked alpha"). O navegador junta as metades num canvas (`components/arrival-video.tsx`).
  Toca em qualquer celular, inclusive iPhone, que não toca WebM com transparência.
- `chegada.webp`: o último quadro, para o movimento reduzido e o fim do vídeo.

Uso:
  python scripts/carros/video.py video.mp4 public/carros/lendaria --inicio 0.9 --duracao 3.6
(`--inicio` é quando o carro começa a entrar; antes disso o vídeo precisa estar vazio.)
"""

import argparse
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

LUMA = np.array([0.299, 0.587, 0.114], dtype=np.float32)


def as_float(img: Image.Image) -> np.ndarray:
    return np.asarray(img, dtype=np.float32) / 255


def blur(x: np.ndarray, radius: float) -> np.ndarray:
    return as_float(Image.fromarray((x * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius)))


def cut(img: Image.Image, plate: np.ndarray, session) -> tuple[np.ndarray, np.ndarray]:
    """Devolve a cor (pré-multiplicada) e a transparência de um quadro."""
    from rembg import remove

    rgb = as_float(img)
    # O fundo escurece um pouco ao longo do vídeo: acerta pela faixa de cima, sem carro.
    gain = rgb[:60].mean(axis=(0, 1)) / plate[:60].mean(axis=(0, 1))
    bg = np.clip(plate * gain, 1e-3, 1)

    a = as_float(remove(img, session=session).getchannel("A"))
    a = as_float(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)))
    a = np.clip((a - 0.1) / 0.8, 0, 1)

    # Borda: a cor é a mistura do carro com o fundo (C = a·F + (1-a)·B); resolve para F.
    safe = np.maximum(a, 0.2)[..., None]
    fg = np.where(a[..., None] > 0.97, rgb, np.clip((rgb - (1 - safe) * bg) / safe, 0, 1))

    rows = np.where(a.max(axis=1) > 0.5)[0]
    ys = np.arange(rgb.shape[0])[:, None]
    car_top, car_bottom = (rows[0], rows[-1]) if len(rows) else (rgb.shape[0], rgb.shape[0])

    # Vidro: na parte de cima do carro, pixel quase igual ao fundo é o estúdio visto pelo vidro.
    diff = np.abs(rgb - bg).max(axis=2)
    upper = ys < car_top + (car_bottom - car_top) * 0.42
    see = blur(np.clip(1 - (diff - 0.05) / 0.10, 0, 1) * upper * (a > 0.5), 1.5)
    glass = fg * 0.28 + np.array([0.02, 0.03, 0.05], dtype=np.float32)
    fg = fg * (1 - see[..., None]) + glass * see[..., None]

    # Sombra: fora do carro e abaixo do meio dele, onde ficou mais escuro que o fundo.
    shade = np.clip((1 - (rgb @ LUMA) / (bg @ LUMA) - 0.03) / 0.5, 0, 1) * (1 - a)
    shade = blur(shade * (ys > (car_top + car_bottom) / 2), 2)
    alpha = a + np.clip(shade * 1.4, 0, 0.9) * (1 - a)
    return fg * a[..., None], alpha


def smooth(frames: list[tuple[np.ndarray, np.ndarray]]) -> list[tuple[np.ndarray, np.ndarray]]:
    out = list(frames)
    for i in range(1, len(frames) - 1):
        trio = frames[i - 1 : i + 2]
        motion = max(float(np.abs(trio[k + 1][1] - trio[k][1]).mean()) for k in range(2))
        weight = float(np.clip(1 - (motion - 0.004) / 0.006, 0, 1))
        print(f"suaviza {i}: movimento {motion:.4f} peso {weight:.2f}", flush=True)
        if weight == 0:
            continue
        col = np.median([c for c, _ in trio], axis=0)
        alpha = np.median([a for _, a in trio], axis=0)
        c0, a0 = frames[i]
        out[i] = (c0 * (1 - weight) + col * weight, a0 * (1 - weight) + alpha * weight)
    return out


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("saida")
    p.add_argument("--inicio", type=float, required=True, help="quando o carro começa a entrar (s)")
    p.add_argument("--duracao", type=float, default=3.6)
    p.add_argument("--largura", type=int, default=960)
    p.add_argument("--fps", type=int, default=60, help="cria quadros intermediários (o Veo grava a 24)")
    args = p.parse_args()

    from rembg import new_session

    out = Path(args.saida)
    out.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmpd = Path(tmp)
        (tmpd / "fundo").mkdir()
        (tmpd / "quadros").mkdir()
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-t", str(max(args.inicio - 0.1, 0.2)), "-i", args.video, str(tmpd / "fundo" / "%03d.png")],
            check=True,
        )
        plate = np.median([as_float(Image.open(f).convert("RGB")) for f in sorted((tmpd / "fundo").glob("*.png"))], axis=0)
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-ss", str(args.inicio), "-t", str(args.duracao), "-i", args.video,
                str(tmpd / "quadros" / "%03d.png"),
            ],
            check=True,
        )

        rate = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", args.video],
            check=True, capture_output=True, text=True,
        ).stdout.strip()
        num, _, den = rate.partition("/")
        source_fps = round(int(num) / int(den or 1))

        session = new_session("isnet-general-use")
        frames = []
        for path in sorted((tmpd / "quadros").glob("*.png")):
            frames.append(cut(Image.open(path).convert("RGB"), plate, session))
            print(f"recorte {path.name}", flush=True)

        # O recorte de cada quadro sai um pouco diferente do vizinho e a borda "pisca".
        # Com o carro quase parado, faz a mediana de três quadros (com ele rápido, não:
        # borraria o movimento).
        frames = smooth(frames)

        # Recorte vertical: a faixa onde aparece carro ou sombra em algum quadro (a largura
        # toda, porque ele entra pela borda direita).
        rows = np.where(np.max([a.max(axis=1) for _, a in frames], axis=0) > 0.05)[0]
        top, bottom = max(rows[0] - 6, 0), min(rows[-1] + 7, frames[0][1].shape[0])
        width = args.largura
        height = round((bottom - top) * width / frames[0][1].shape[1] / 2) * 2
        print(f"quadro {width}x{height}", flush=True)

        seq = tmpd / "saida"
        seq.mkdir()
        for i, (col, a) in enumerate(frames):
            col, a = col[top:bottom], a[top:bottom]
            stacked = np.concatenate([col, np.repeat(a[..., None], 3, axis=2)], axis=0)
            Image.fromarray((stacked * 255).round().astype(np.uint8)).resize((width, height * 2), Image.LANCZOS).save(seq / f"{i:03d}.png")
            if i == len(frames) - 1:
                rgba = np.concatenate([np.clip(col / np.maximum(a[..., None], 1e-3), 0, 1), a[..., None]], axis=2)
                poster = Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA").resize((width, height), Image.LANCZOS)
                poster.save(out / "chegada.webp", quality=88, method=6)
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-framerate", str(source_fps), "-i", str(seq / "%03d.png"),
                # Quadros intermediários só agora, sobre o recorte pronto (cor e transparência
                # juntas): assim eles não pulam em relação aos quadros reais.
                "-vf", f"minterpolate=fps={args.fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "slow",
                "-movflags", "+faststart", "-an", str(out / "chegada.mp4"),
            ],
            check=True,
        )


if __name__ == "__main__":
    main()
