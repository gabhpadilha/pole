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
};

const CARD_ART: Record<string, CardArt> = {
};

export function cardArt(editionId: string | undefined, rarity: Rarity): CardArt | undefined {
  return editionId ? CARD_ART[`${editionId}-${rarity}`] : undefined;
}

/** A arte de uma moldura de edição (`e-natal-2026-ep`); comuns e raras não têm. */
export function artForFrame(frame: { id: string; rarity: Rarity }): CardArt | undefined {
  const match = /^e-([a-z]+)-\d{4}-/.exec(frame.id);
  return cardArt(match?.[1], frame.rarity);
}
