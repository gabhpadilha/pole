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
  python scripts/carros/video.py video.mp4 public/carros/epica --inicio 1.125 --croma
(`--inicio` é quando o carro começa a entrar. No fundo cinza, antes disso o vídeo precisa
estar vazio; no croma, não.)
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


def green_key(rgb: np.ndarray, lo: float = 0.12, hi: float = 0.22) -> np.ndarray:
    """1 onde não é o verde do croma: quanto o verde passa do maior entre vermelho e azul,
    em proporção ao próprio verde (a sombra no verde continua verde)."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    k = (g - np.maximum(r, b)) / np.maximum(g, 0.08)
    return np.clip(1 - (k - lo) / (hi - lo), 0, 1)


def chroma_plate(raw: list[np.ndarray]) -> np.ndarray:
    """Fundo limpo do vídeo em croma, montado dos próprios quadros: os primeiros (o carro
    só na borda direita) e, onde o carro estava neles, os últimos (ele já passou). O que
    nunca aparece livre é completado pela linha."""

    def occupied(frames: list[np.ndarray]) -> np.ndarray:
        k = np.max([green_key(x) for x in frames], axis=0) > 0.05
        # Folga larga: a sombra do carro vai além dele.
        return as_float(Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(41))) > 0.5

    early, late = raw[:3], raw[-10:]
    plate = np.median(early, axis=0)
    occ, late_occ = occupied(early), occupied(late)
    plate = np.where((occ & ~late_occ)[..., None], np.median(late, axis=0), plate)
    holes = occ & late_occ
    for y in np.where(holes.any(axis=1))[0]:
        good = np.where(~holes[y])[0]
        if len(good):
            for c in range(3):
                plate[y, :, c] = np.interp(np.arange(plate.shape[1]), good, plate[y, good, c])
    return plate


def cut_chroma(rgb: np.ndarray, plate: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Recorte pelo fundo limpo: o pixel é fundo (com sombra) se for o fundo escurecido,
    C ≈ s·P; se tiver outra cor, é carro. Não usa o verde direto: o carro brilhante
    reflete o verde e as partes escuras sumiriam junto."""
    P = np.maximum(plate, 1e-3)
    sc = np.clip((rgb * P).sum(axis=2) / (P * P).sum(axis=2), 0, 1.3)
    resid = np.abs(rgb - sc[..., None] * P).max(axis=2)
    a = np.clip((resid - 0.035) / 0.06, 0, 1)
    a = np.maximum(a, (sc < 0.3).astype(np.float32))  # escuro demais para ser sombra
    a = as_float(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)))

    # Cromado, prata e vidro refletem o verde e "furam" a máscara. Tudo o que fica fechado
    # pelo contorno do carro é carro: preenche. Na parte de cima (vidro), o furo vira vidro
    # escuro; embaixo (faixas, rodas), fica a cor original sem o verde.
    from scipy.ndimage import binary_fill_holes, label

    # Sujeira solta no chão vira pontinho: fica só o que tem tamanho de carro.
    parts, count = label(a > 0.5)
    if count:
        sizes = np.bincount(parts.ravel())[1:]
        keep = np.isin(parts, np.where(sizes > sizes.max() * 0.02)[0] + 1)
        a = a * as_float(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)))
    solid = binary_fill_holes(a > 0.5)
    hole = solid & (a < 0.98)
    rows = np.where(solid.any(axis=1))[0]
    ys = np.arange(rgb.shape[0])[:, None]
    top, bottom = (rows[0], rows[-1]) if len(rows) else (rgb.shape[0], rgb.shape[0])
    glass = blur(hole * (ys < top + (bottom - top) * 0.45) * (1 - a), 1.2)
    a = np.where(solid, 1.0, a)

    bg = P * np.minimum(sc, 1)[..., None]
    safe = np.maximum(a, 0.15)[..., None]
    fg = np.where(a[..., None] > 0.98, rgb, np.clip((rgb - (1 - safe) * bg) / safe, 0, 1))
    # Tira o reflexo verde: o verde não passa do maior entre vermelho e azul.
    fg[..., 1] = np.minimum(fg[..., 1], np.maximum(fg[..., 0], fg[..., 2]) * 1.02)
    dark = fg * 0.28 + np.array([0.02, 0.03, 0.05], dtype=np.float32)
    fg = fg * (1 - glass[..., None]) + dark * glass[..., None]

    mid = (top + bottom) / 2
    shade = blur(np.clip((1 - sc - 0.05) / 0.5, 0, 1) * (1 - a) * (ys > mid), 2)
    alpha = a + np.clip(shade * 1.3, 0, 0.85) * (1 - a)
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


def stop_index(frames: list[tuple[np.ndarray, np.ndarray]]) -> int:
    """Primeiro quadro em que o carro já está quase parado (e não volta a correr)."""
    motion = [float(np.abs(frames[i + 1][1] - frames[i][1]).mean()) for i in range(len(frames) - 1)]
    for i in range(len(motion)):
        if max(motion[i:]) < 0.008:
            return i
    return len(frames) - 1


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("saida")
    p.add_argument("--inicio", type=float, required=True, help="quando o carro começa a entrar (s)")
    p.add_argument("--duracao", type=float, default=3.6)
    p.add_argument("--largura", type=int, default=960)
    p.add_argument("--fps", type=int, default=60, help="cria quadros intermediários (o Veo grava a 24)")
    p.add_argument("--croma", action="store_true", help="fundo verde de croma (o vídeo não precisa começar vazio)")
    args = p.parse_args()

    from rembg import new_session

    out = Path(args.saida)
    out.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmpd = Path(tmp)
        (tmpd / "fundo").mkdir()
        (tmpd / "quadros").mkdir()
        if not args.croma:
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

        paths = sorted((tmpd / "quadros").glob("*.png"))
        frames = []
        if args.croma:
            raw = [as_float(Image.open(path).convert("RGB")) for path in paths]
            plate = chroma_plate(raw)
            for path, rgb in zip(paths, raw):
                frames.append(cut_chroma(rgb, plate))
                print(f"recorte {path.name}", flush=True)
            del raw
        else:
            session = new_session("isnet-general-use")
            for path in paths:
                frames.append(cut(Image.open(path).convert("RGB"), plate, session))
                print(f"recorte {path.name}", flush=True)

        # O recorte de cada quadro sai um pouco diferente do vizinho e a borda "pisca".
        # Com o carro quase parado, faz a mediana de três quadros (com ele rápido, não:
        # borraria o movimento).
        stop = stop_index(frames)
        print(f"carro parado a partir do quadro {stop}", flush=True)
        frames = smooth(frames)

        # Parado, não há o que animar, e cada quadro recortado sai um pouco diferente
        # (asa, sombra, cinza da pintura): o carro "pisca". O vídeo acaba logo depois que
        # ele para e o último quadro vira a imagem parada (mediana dos quadros finais, já
        # assentado), com os quadros de antes se fundindo nela. O balanço de motor ligado
        # fica com o app.
        still = (
            np.median([c for c, _ in frames[-12:]], axis=0),
            np.median([a for _, a in frames[-12:]], axis=0),
        )
        end = min(len(frames), stop + 8)
        frames = frames[:end]
        for k in range(4):
            i = end - 4 + k
            w = (k + 1) / 4
            frames[i] = (frames[i][0] * (1 - w) + still[0] * w, frames[i][1] * (1 - w) + still[1] * w)
        print(f"duração do vídeo {round(end / source_fps * 1000)} ms", flush=True)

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
        col, a = still[0][top:bottom], still[1][top:bottom]
        rgba = np.concatenate([np.clip(col / np.maximum(a[..., None], 1e-3), 0, 1), a[..., None]], axis=2)
        poster = Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA").resize((width, height), Image.LANCZOS)
        poster.save(out / "chegada.webp", quality=90, method=6)
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-framerate", str(source_fps), "-i", str(seq / "%03d.png"),
                # Quadros intermediários só enquanto o carro corre, e sobre o recorte pronto.
                # Parado, o quadro criado sai mais mole que o real e o carro "pisca" entre
                # nítido e borrado: ali só repete os quadros reais.
                "-filter_complex",
                f"[0]split[r][s];"
                f"[r]trim=end_frame={stop},minterpolate=fps={args.fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1[a];"
                f"[s]trim=start_frame={stop},setpts=PTS-STARTPTS,fps={args.fps}[b];"
                f"[a][b]concat=n=2:v=1[v]",
                "-map", "[v]",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "slow",
                "-movflags", "+faststart", "-an", str(out / "chegada.mp4"),
            ],
            check=True,
        )


if __name__ == "__main__":
    main()
