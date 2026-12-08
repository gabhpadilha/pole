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
   * Vídeo do carro chegando (`chegada.mp4`, de `scripts/carros/video.py`): largura ÷
   * altura de um quadro. Sem vídeo, a chegada usa a imagem de lado com os aros girando.
   */
  arrivalAspect?: number;
  /** Duração desse vídeo em ms (o script mostra): depois dele, o carro fica parado na imagem. */
  arrivalMs?: number;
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
    arrivalAspect: 960 / 268,
    arrivalMs: 2000,
    wheels: [
      { x: 20.43, y: 74.35, d: 11.69 },
      { x: 76.78, y: 73.38, d: 11.69 },
    ],
  },
  lendaria: {
    sideAspect: 918 / 293,
    arrivalAspect: 960 / 246,
    arrivalMs: 1917,
    wheels: [
      { x: 22.82, y: 72.24, d: 11.91 },
      { x: 83.88, y: 71.58, d: 11.91 },
    ],
  },
};

export type CarView = "34" | "cima" | "lado";

/** Pintura original das artes (o azul em que o Gemini gerou): o carro não muda de cor. */
export const ORIGINAL_PAINT = "#3b82f6";

/** Caminho da arte do carro (`hex` com ou sem `#`; por padrão, a pintura original). */
export function carImage(rarity: Rarity, view: CarView, hex: string = ORIGINAL_PAINT): string {
  return `/carros/${rarity}/${view}-${hex.replace("#", "").toLowerCase()}.webp`;
}

/** Vídeo do carro chegando (na cor original do carro) e o último quadro dele (`.webp`). */
export function arrivalVideo(rarity: Rarity): { src: string; poster: string } {
  const base = `/carros/${rarity}/chegada`;
  return { src: `${base}.mp4`, poster: `${base}.webp` };
}

/** Aro da vista de lado (0 = dianteiro, 1 = traseiro). Não muda com a cor. */
export function wheelImage(rarity: Rarity, index: 0 | 1): string {
  return `/carros/${rarity}/lado-roda-${index}.webp`;
}
