/**
 * Carros do evento Temporada 90 (`docs/eventos/temporada-90.md`). Cada carro vem com a sua
 * carta: são um item só na coleção. Comum e rara têm a carta feita em código, nas cores
 * da pintura do carro; épica e lendária usam as artes do Gemini (`lib/card-art.ts`).
 *
 * Artes em `public/carros/<id>/`: `34.webp` (3/4, carta e garagem), `lado.webp` (pacote)
 * e `cima.webp` (pista), recortadas por `scripts/carros/pintar.py`.
 */

import type { Frame, Rarity } from "./skins";

export type EventCar = {
  id: string;
  name: string;
  rarity: Rarity;
  /** Cor da carroceria: vira a moldura da carta. */
  body: string;
  /** As duas cores da faixa da pintura: viram as faixas do fundo da carta. */
  stripes: [string, string];
  /** Só na rara: o fio por dentro da moldura (o detalhe a mais). */
  pinstripe?: string;
};

export type CarView = "34" | "lado" | "cima";

export const EVENT_CARS: EventCar[] = [
  { id: "hatch-clube", name: "Hatch Clube", rarity: "comum", body: "#eef1f5", stripes: ["#e0242c", "#1f4fd1"] },
  { id: "seda-copa", name: "Sedã Copa", rarity: "comum", body: "#1f5fbf", stripes: ["#f5c400", "#eef1f5"] },
  { id: "picape-box", name: "Picape de Box", rarity: "comum", body: "#d6262c", stripes: ["#eef1f5", "#2747b8"] },
  { id: "hatch-turismo", name: "Hatch Turismo", rarity: "rara", body: "#1b2a5c", stripes: ["#f2c230", "#eef1f5"], pinstripe: "#f2c230" },
  { id: "cupe-grupo-a", name: "Cupê Grupo A", rarity: "rara", body: "#17181c", stripes: ["#e0242c", "#eef1f5"], pinstripe: "#e0242c" },
  { id: "seda-turismo", name: "Sedã Turismo", rarity: "rara", body: "#1e3a9e", stripes: ["#eef1f5", "#d32f3a"], pinstripe: "#eef1f5" },
];

export function eventCarImage(car: EventCar, view: CarView): string {
  return `/carros/${car.id}/${view}.webp`;
}

/** A moldura da carta de código do carro: lisa na comum, com o fio por dentro na rara. */
export function eventCarFrame(car: EventCar): Frame {
  return {
    id: `t90-${car.id}`,
    name: car.name,
    rarity: car.rarity,
    pattern: car.pinstripe ? "faixa" : "liso",
    colors: [car.body, car.pinstripe ?? car.body],
  };
}
