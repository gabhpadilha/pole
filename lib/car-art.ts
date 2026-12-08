/**
 * Artes dos carros (Gemini, recortadas e pintadas por `scripts/carros/pintar.py`).
 *
 * Um carro por raridade. Cada um tem três vistas em `public/carros/<raridade>/`,
 * uma imagem por cor de piloto (o hex sem `#`):
 * - `34-<hex>.webp`: 3/4 de frente (garagem, carta);
 * - `cima-<hex>.webp`: de cima (pista do GP);
 * - `lado-<hex>.webp`: de lado, virado para a esquerda (chegada no pacote), com os aros
 *   em `lado-roda-<n>.webp`, que giram por cima da roda parada.
 */

import type { Rarity } from "./skins";

export type Wheel = {
  /** Centro do aro, em % da largura e da altura da imagem de lado. */
  x: number;
  y: number;
  /** Diâmetro do aro, em % da largura. */
  d: number;
};

type CarArt = {
  /** Largura ÷ altura da imagem de lado. */
  sideAspect: number;
  wheels: [Wheel, Wheel];
  /**
   * Vídeo do carro chegando (`chegada-<hex>.mp4`, de `scripts/carros/video.py`): largura ÷
   * altura de um quadro. Sem vídeo, a chegada usa a imagem de lado com os aros girando.
   */
  arrivalAspect?: number;
};

/** Medidas que o script grava em `lado-rodas.json`. */
export const CAR_ART: Record<Rarity, CarArt> = {
  comum: {
    sideAspect: 852 / 364,
    wheels: [
      { x: 18.71, y: 77.83, d: 10.32 },
      { x: 82.32, y: 77.83, d: 10.32 },
    ],
  },
  rara: {
    sideAspect: 891 / 327,
    wheels: [
      { x: 20.74, y: 75.06, d: 12.93 },
      { x: 81.46, y: 75.06, d: 12.93 },
    ],
  },
  epica: {
    sideAspect: 902 / 303,
    wheels: [
      { x: 20.43, y: 74.35, d: 11.69 },
      { x: 76.78, y: 73.38, d: 11.69 },
    ],
  },
  lendaria: {
    sideAspect: 918 / 293,
    arrivalAspect: 960 / 246,
    wheels: [
      { x: 22.82, y: 72.24, d: 11.91 },
      { x: 83.88, y: 71.58, d: 11.91 },
    ],
  },
};

export type CarView = "34" | "cima" | "lado";

/** Caminho da arte do carro na cor do piloto (`hex` com ou sem `#`). */
export function carImage(rarity: Rarity, view: CarView, hex: string): string {
  return `/carros/${rarity}/${view}-${hex.replace("#", "").toLowerCase()}.webp`;
}

/** Vídeo do carro chegando na cor do piloto, e o último quadro dele (`.webp`). */
export function arrivalVideo(rarity: Rarity, hex: string): { src: string; poster: string } {
  const base = `/carros/${rarity}/chegada-${hex.replace("#", "").toLowerCase()}`;
  return { src: `${base}.mp4`, poster: `${base}.webp` };
}

/** Aro da vista de lado (0 = dianteiro, 1 = traseiro). Não muda com a cor. */
export function wheelImage(rarity: Rarity, index: 0 | 1): string {
  return `/carros/${rarity}/lado-roda-${index}.webp`;
}
