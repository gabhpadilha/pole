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
  /** O evento em que o carro entrou nos pacotes (depois ele fica neles para sempre). */
  event: string;
  /**
   * Só na lendária: o vídeo do carro chegando (`chegada.mp4` e `chegada.webp` em
   * `public/carros/<id>/`, de `scripts/carros/video.py`). Largura ÷ altura de um quadro e
   * duração em ms, que o script mostra.
   */
  arrival?: { aspect: number; ms: number };
};

/** O evento mais novo: os carros dele ganham o selo "Novo" no Box. */
export const LATEST_EVENT = "Temporada 90";

/** Carros da temporada: os 6 de hoje e as 3 épicas e 3 lendárias que ainda vêm do Gemini. */
export const SEASON_CARS = 12;

export type CarView = "34" | "lado" | "cima";

const FRAME_PREFIX = "t90-";

export const EVENT_CARS: EventCar[] = [
  { id: "hatch-clube", name: "Hatch Clube", rarity: "comum", body: "#eef1f5", stripes: ["#e0242c", "#1f4fd1"], event: LATEST_EVENT },
  { id: "seda-copa", name: "Sedã Copa", rarity: "comum", body: "#1f5fbf", stripes: ["#f5c400", "#eef1f5"], event: LATEST_EVENT },
  { id: "picape-box", name: "Picape de Box", rarity: "comum", body: "#d6262c", stripes: ["#eef1f5", "#2747b8"], event: LATEST_EVENT },
  { id: "hatch-turismo", name: "Hatch Turismo", rarity: "rara", body: "#1b2a5c", stripes: ["#f2c230", "#eef1f5"], pinstripe: "#f2c230", event: LATEST_EVENT },
  { id: "cupe-grupo-a", name: "Cupê Grupo A", rarity: "rara", body: "#17181c", stripes: ["#e0242c", "#eef1f5"], pinstripe: "#e0242c", event: LATEST_EVENT },
  { id: "seda-turismo", name: "Sedã Turismo", rarity: "rara", body: "#1e3a9e", stripes: ["#eef1f5", "#d32f3a"], pinstripe: "#eef1f5", event: LATEST_EVENT },
  { id: "stock-90", name: "Stock 90", rarity: "epica", body: "#f4f5f7", stripes: ["#d9262c", "#f4f5f7"], event: LATEST_EVENT },
  { id: "preto-e-ouro", name: "Preto e Ouro", rarity: "epica", body: "#111111", stripes: ["#c9a24a", "#111111"], event: LATEST_EVENT },
  { id: "turismo-verde", name: "Turismo Verde", rarity: "epica", body: "#1d4fb8", stripes: ["#2fae5a", "#1d4fb8"], event: LATEST_EVENT },
  { id: "gt-flecha", name: "GT Flecha", rarity: "lendaria", body: "#d4202a", stripes: ["#f4f5f7", "#d4202a"], event: LATEST_EVENT, arrival: { aspect: 960 / 348, ms: 1625 } },
  { id: "gt-sol", name: "GT Sol", rarity: "lendaria", body: "#f2b705", stripes: ["#f4f5f7", "#d4202a"], event: LATEST_EVENT, arrival: { aspect: 960 / 334, ms: 2458 } },
  { id: "gt-marinho", name: "GT Marinho", rarity: "lendaria", body: "#1d2f5c", stripes: ["#f2b705", "#f4f5f7"], event: LATEST_EVENT, arrival: { aspect: 960 / 280, ms: 1625 } },
];

export function eventCarImage(car: EventCar, view: CarView): string {
  return `/carros/${car.id}/${view}.webp`;
}

/** O vídeo de chegada do carro (só lendária), pronto para a abertura do pacote. */
export function eventCarArrival(car: EventCar): { src: string; poster: string; aspect: number; ms: number } | undefined {
  if (!car.arrival) return undefined;
  const base = `/carros/${car.id}/chegada`;
  return { src: `${base}.mp4`, poster: `${base}.webp`, ...car.arrival };
}

/** A moldura da carta de código do carro: lisa na comum, com o fio por dentro na rara. */
export function eventCarFrame(car: EventCar): Frame {
  return {
    id: `${FRAME_PREFIX}${car.id}`,
    name: car.name,
    rarity: car.rarity,
    pattern: car.pinstripe ? "faixa" : "liso",
    colors: [car.body, car.pinstripe ?? car.body],
  };
}


/** O carro de um par pelo id da moldura (`t90-<carro>`); undefined se a moldura não é de carro. */
export function eventCarForFrame(frameId: string | null | undefined): EventCar | undefined {
  if (!frameId?.startsWith(FRAME_PREFIX)) return undefined;
  return EVENT_CARS.find((car) => car.id === frameId.slice(FRAME_PREFIX.length));
}

/** As molduras dos pares de uma raridade (as que saem no pacote). */
export function eventFrames(rarity: Rarity): Frame[] {
  return EVENT_CARS.filter((car) => car.rarity === rarity).map(eventCarFrame);
}
