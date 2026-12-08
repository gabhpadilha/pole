/**
 * Artes dos carros (Gemini, recortadas e pintadas por `scripts/carros/pintar.py`).
 *
 * Um carro por raridade. Cada um tem três vistas em `public/carros/<raridade>/`,
 * uma imagem por cor de piloto (o hex sem `#`):
 * - `34-<hex>.webp`: 3/4 de frente (garagem, carta);
 * - `cima-<hex>.webp`: de cima (pista do GP);
 * - `lado-<hex>.webp`: de lado, virado para a esquerda (chegada no pacote: parada na
 *   comum e na rara, vídeo na épica e na lendária).
 */

import type { Rarity } from "./skins";

type CarArt = {
  /** Largura ÷ altura da imagem de lado. */
  sideAspect: number;
  /**
   * Vídeo do carro chegando (`chegada.mp4`, de `scripts/carros/video.py`): largura ÷
   * altura de um quadro. Sem vídeo (comum e rara), a imagem de lado surge parada.
   */
  arrivalAspect?: number;
  /** Duração desse vídeo em ms (o script mostra): depois dele, o carro fica parado na imagem. */
  arrivalMs?: number;
};

/** Medidas que o script grava em `lado-rodas.json`. */
export const CAR_ART: Record<Rarity, CarArt> = {
  comum: {
    sideAspect: 852 / 364,
  },
  rara: {
    sideAspect: 891 / 327,
  },
  epica: {
    sideAspect: 902 / 303,
    arrivalAspect: 960 / 268,
    arrivalMs: 2000,
  },
  lendaria: {
    sideAspect: 918 / 293,
    arrivalAspect: 960 / 246,
    arrivalMs: 1917,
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

