"""Trilha do vídeo do Pole: 120 BPM, sintetizada do zero (sem amostras de terceiros).
Gera assets/trilha.wav (rode dentro desta pasta) com música e efeitos no tempo dos cortes;
depois converta: ffmpeg -i assets/trilha.wav -c:a aac -b:a 192k assets/trilha.m4a"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 112.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(42)
L = np.zeros(N); R = np.zeros(N)
side = np.zeros(N)  # envelope de sidechain


def t(n):
    return np.arange(n) / SR


def put(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i]
    gl = gain * np.sqrt(0.5 * (1 - pan)); gr = gain * np.sqrt(0.5 * (1 + pan))
    L[i:i + len(sig)] += sig * gl; R[i:i + len(sig)] += sig * gr


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def kick():
    n = int(0.45 * SR); tt = t(n)
    f = 45 + 110 * np.exp(-tt * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 7) + 0.3 * np.exp(-tt * 300) * rng.standard_normal(n) * 0.3


def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR)
    x = hp(rng.standard_normal(n), 7000)
    return x * np.exp(-t(n) * (14 if open_ else 80))


def clap():
    n = int(0.25 * SR); x = bp(rng.standard_normal(n), 900, 3000)
    env = np.exp(-t(n) * 18)
    for d in (0.0, 0.012, 0.024):
        env += np.where(t(n) > d, np.exp(-(t(n) - d) * 120), 0) * 0.6
    return x * env * 0.6


def saw(freq, dur, cutoff=1200, decay=6.0):
    n = int(dur * SR); tt = t(n)
    x = 2 * ((tt * freq) % 1) - 1
    x = x + 0.5 * (2 * ((tt * freq * 1.005) % 1) - 1)
    return lp(x, cutoff) * np.exp(-tt * decay)


def pluck(freq, dur=0.25):
    n = int(dur * SR); tt = t(n)
    x = np.sign(np.sin(2 * np.pi * freq * tt)) * 0.5 + np.sin(2 * np.pi * freq * 2 * tt) * 0.3
    return lp(x, 3500) * np.exp(-tt * 14)


def pad(freqs, dur):
    n = int(dur * SR); tt = t(n); x = np.zeros(n)
    for f in freqs:
        for d in (-0.004, 0.0, 0.004):
            x += 2 * ((tt * f * (1 + d)) % 1) - 1
    x = lp(x / (len(freqs) * 3), 1400)
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (dur - tt) / 1.0)
    return x * env


def noise_riser(dur, lo=300, hi=9000):
    n = int(dur * SR); tt = t(n); x = rng.standard_normal(n)
    out = np.zeros(n); seg = int(0.05 * SR)
    for s in range(0, n, seg):
        f = lo * (hi / lo) ** (s / n)
        out[s:s + seg] = bp(x[s:s + seg + 1000], f * 0.7, min(f * 1.4, 20000))[:len(out[s:s + seg])]
    return out * (tt / dur) ** 2


def whoosh(dur=0.7):
    n = int(dur * SR); tt = t(n)
    x = bp(rng.standard_normal(n), 400, 5000)
    env = np.sin(np.pi * np.clip(tt / dur, 0, 1)) ** 2
    return x * env


def hit():
    n = int(2.5 * SR); tt = t(n)
    sub = np.sin(2 * np.pi * (38 + 60 * np.exp(-tt * 12)).cumsum() / SR) * np.exp(-tt * 2.2)
    crash = hp(rng.standard_normal(n), 3000) * np.exp(-tt * 3) * 0.35
    body = lp(rng.standard_normal(n), 600) * np.exp(-tt * 9) * 0.8
    return sub + crash + body


def slam():
    n = int(0.6 * SR); tt = t(n)
    return np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 25)).cumsum() / SR) * np.exp(-tt * 8) + lp(rng.standard_normal(n), 2500) * np.exp(-tt * 25) * 0.6


def zip_(dur=0.35):
    n = int(dur * SR); tt = t(n)
    f = 600 + 4000 * (tt / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6) * 0.25 + bp(rng.standard_normal(n), 2000, 8000) * np.sin(np.pi * tt / dur) * 0.4


def engine(dur=2.2):
    n = int(dur * SR); tt = t(n)
    c = 1.05  # momento em que passa no meio
    f = 95 * np.where(tt < c, 1.25, 0.8) * (1 + 0.15 * np.tanh((c - tt) * 4))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) + 0.5 * np.sign(np.sin(ph * 2))
    x = lp(x, 1800) + lp(rng.standard_normal(n), 900) * 0.4
    env = np.exp(-((tt - c) / 0.45) ** 2)
    pan = np.tanh((tt - c) * 3)
    return x * env, pan


def beep(f=640, d=0.2):
    n = int(d * SR); tt = t(n)
    return np.sin(2 * np.pi * f * tt) * np.minimum(1, (d - tt) / 0.03) * np.minimum(1, tt / 0.004)


# ---- Música ----
NOTE = {'E1': 41.2, 'G1': 49.0, 'A1': 55.0, 'B1': 61.74, 'C2': 65.41, 'D2': 73.42, 'E2': 82.41}
BASS = ['E2', 'E2', 'E2', 'G1', 'A1', 'A1', 'B1', 'D2']  # por colcheia, compasso de 4 tempos
ARP = [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 246.94]


def section(a, b, full=True, arp=True):
    beat = a
    while beat < b - 1e-6:
        i = int(round((beat - a) / BEAT))
        put(kick(), beat, 0.9)
        side_env(beat)
        if full:
            put(hat(True), beat + BEAT / 2, 0.16, 0.2)
            if i % 2 == 1: put(clap(), beat, 0.5, -0.1)
        for k in range(2):
            put(hat(False), beat + k * BEAT / 2 + BEAT / 4, 0.08, -0.3)
        for k in range(2):
            idx = (i * 2 + k) % 8
            put(saw(NOTE[BASS[idx]] * 2, BEAT / 2, 900, 5), beat + k * BEAT / 2, 0.28)
        if arp:
            for k in range(4):
                put(pluck(ARP[(i * 4 + k) % 8]), beat + k * BEAT / 4, 0.12, 0.4 if k % 2 else -0.4)
        beat += BEAT


def side_env(at):
    i = int(at * SR); n = int(0.3 * SR)
    e = 1 - 0.6 * np.exp(-t(n) * 14)
    side[i:i + n] = np.minimum(side[i:i + n], e[: max(0, min(n, N - i))]) if False else side[i:i + n]


# sidechain simplificado: só abaixa o que vier depois do kick (aplicado na música inteira)
music_L = None

# Introdução: drone e subida até a marca
put(pad([82.41, 123.47, 164.81], 4.2), 0.0, 0.25)
put(noise_riser(3.8), 0.2, 0.18)
section(4.0, 8.0, full=False, arp=False)
section(8.0, 76.0)
put(noise_riser(2.0), 76.0, 0.2)
# Pausa do calendário: pad e chimbal
put(pad([82.41, 98.0, 123.47, 164.81], 6.2), 78.0, 0.3)
b = 78.0
while b < 84.0:
    put(hat(False), b + 0.25, 0.08); b += 0.5
put(noise_riser(1.9), 82.1, 0.22)
section(84.0, 104.0)
# Final
put(pad([82.41, 123.47, 164.81, 196.0], 8.0), 104.0, 0.3)

# ---- Efeitos ----
e, pan = engine(); i0 = int(0.0 * SR)
L[i0:i0 + len(e)] += e * 0.55 * np.sqrt(0.5 * (1 - pan)); R[i0:i0 + len(e)] += e * 0.55 * np.sqrt(0.5 * (1 + pan))
put(hit(), 4.0, 0.7)
for s in (8.37, 10.87, 13.37, 15.87, 63.35, 25.5): put(slam(), s, 0.55)
put(hit(), 42.4, 0.5)
for z in (9.3, 11.8, 14.3, 16.8): put(zip_(), z, 0.4)
for w in (7.6, 17.6, 27.6, 37.6, 47.6, 55.6, 67.6, 77.6, 83.6, 95.6, 103.6): put(whoosh(), w, 0.35)
for k in range(5): put(beep(), 104.4 + k * 0.22, 0.25)
put(hit(), 105.9, 0.8)

mix = np.stack([L, R], 1)
# Sidechain: abaixa a música um pouco logo depois de cada tempo (efeito de "respiração")
env = np.ones(N)
for k in range(int(DUR / BEAT)):
    at = k * BEAT
    if 8 <= at < 76 or 84 <= at < 104:
        i = int(at * SR); n = min(int(0.25 * SR), N - i)
        env[i:i + n] = np.minimum(env[i:i + n], 1 - 0.35 * np.exp(-t(n) * 16))
mix *= env[:, None]
# fade final
fo = int(3.0 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
peak = np.max(np.abs(mix)); mix = mix / peak * 0.89
wavfile.write('assets/trilha.wav', SR, (mix * 32767).astype(np.int16))
print('ok', peak)
