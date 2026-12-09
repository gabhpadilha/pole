/**
 * Artes de moldura e fundo das cartas épicas e lendárias (Gemini, montadas por
 * `scripts/cartas/montar-carta.py`). A chave é a edição e a raridade: a arte não muda
 * com o ano (o selo, sim).
 *
 * Medidas em % da caixa da carta (a borda de fora da faixa de metal), que o script imprime.
 */

import type { Rarity } from "./skins";

export type CardArt = {
  background: string;
  frame: string;
  /** Largura ÷ altura da caixa da carta. */
  aspect: number;
  /** Onde a imagem da moldura fica em relação à caixa (passa dela por causa dos enfeites). */
  frameBox: { left: number; top: number; width: number; height: number };
  /** Recuo do miolo (onde o conteúdo fica livre da moldura). */
  hole: { top: number; right: number; bottom: number; left: number };
  /** Raio do canto de fora, em % da largura e da altura. */
  radius: { x: number; y: number };
  /** Só na lendária: o anel que gira atrás da carta (`scripts/cartas/peca.py`). */
  ring?: string;
};

const CARD_ART: Record<string, CardArt> = {
  // Temporada 90 · Stock 90 (épica). Arte: docs/cartas/t90/stock-90/.
  "t90-stock-90": {
    background: "/cartas/t90/stock-90-fundo.webp",
    frame: "/cartas/t90/stock-90-moldura.webp",
    aspect: 1193 / 2034,
    frameBox: { left: -15.0, top: -13.32, width: 130.09, height: 126.65 },
    hole: { top: 3.79, right: 6.45, bottom: 3.79, left: 6.45 },
    radius: { x: 5.4, y: 3.2 },
  },
  // Temporada 90 · Preto e Ouro (épica). Arte: docs/cartas/t90/preto-e-ouro/.
  "t90-preto-e-ouro": {
    background: "/cartas/t90/preto-e-ouro-fundo.webp",
    frame: "/cartas/t90/preto-e-ouro-moldura.webp",
    aspect: 1218 / 1963,
    frameBox: { left: -13.71, top: -15.64, width: 127.42, height: 131.23 },
    hole: { top: 4.38, right: 7.06, bottom: 4.38, left: 7.06 },
    radius: { x: 5.4, y: 3.2 },
  },
  // Temporada 90 · Turismo Verde (épica). Arte: docs/cartas/t90/turismo-verde/.
  "t90-turismo-verde": {
    background: "/cartas/t90/turismo-verde-fundo.webp",
    frame: "/cartas/t90/turismo-verde-moldura.webp",
    aspect: 1254 / 2008,
    frameBox: { left: -11.88, top: -14.09, width: 123.76, height: 128.29 },
    hole: { top: 3.88, right: 6.22, bottom: 3.88, left: 6.22 },
    radius: { x: 5.4, y: 3.2 },
  },
  // Temporada 90 · GT Flecha (lendária). Arte: docs/cartas/t90/gt-flecha/.
  "t90-gt-flecha": {
    background: "/cartas/t90/gt-flecha-fundo.webp",
    frame: "/cartas/t90/gt-flecha-moldura.webp",
    aspect: 1220 / 1935,
    frameBox: { left: -13.61, top: -16.64, width: 127.21, height: 133.13 },
    hole: { top: 4.6, right: 7.3, bottom: 4.6, left: 7.3 },
    radius: { x: 5.4, y: 3.2 },
    ring: "/cartas/t90/gt-flecha-anel.webp",
  },
  // Temporada 90 · GT Sol (lendária). Arte: docs/cartas/t90/gt-sol/. Borda de 68 px; o miolo
  // vai até a borda de dentro do filete dourado (o script juntava o vão escuro ao miolo).
  "t90-gt-sol": {
    background: "/cartas/t90/gt-sol-fundo.webp",
    frame: "/cartas/t90/gt-sol-moldura.webp",
    aspect: 1258 / 2046,
    frameBox: { left: -11.69, top: -13.15, width: 123.37, height: 125.9 },
    hole: { top: 4.15, right: 6.76, bottom: 4.15, left: 6.76 },
    radius: { x: 5.4, y: 3.2 },
    ring: "/cartas/t90/gt-sol-anel.webp",
  },
  "t90-gt-marinho": {
    background: "/cartas/t90/gt-marinho-fundo.webp",
    frame: "/cartas/t90/gt-marinho-moldura.webp",
    aspect: 1190 / 1966,
    frameBox: { left: -15.21, top: -21.52, width: 130.42, height: 142.73 },
    hole: { top: 4.58, right: 7.56, bottom: 4.58, left: 7.56 },
    radius: { x: 5.4, y: 3.2 },
    ring: "/cartas/t90/gt-marinho-anel.webp",
  },
};

export function cardArt(editionId: string | undefined, rarity: Rarity): CardArt | undefined {
  return editionId ? CARD_ART[`${editionId}-${rarity}`] : undefined;
}

/** A arte de uma moldura: par de evento (`t90-stock-90`) ou edição (`e-natal-2026-ep`). Comuns e raras não têm. */
export function artForFrame(frame: { id: string; rarity: Rarity }): CardArt | undefined {
  if (CARD_ART[frame.id]) return CARD_ART[frame.id];
  const match = /^e-([a-z]+)-\d{4}-/.exec(frame.id);
  return cardArt(match?.[1], frame.rarity);
}
