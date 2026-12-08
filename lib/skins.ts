/**
 * Catálogo de molduras da carta (as skins da v1) e o calendário de edições.
 *
 * - Comuns: permanentes, feitas no código (padrão × cor).
 * - Cada mês tem uma edição do calendário, que volta todo ano com o selo
 *   do ano novo. Cada edição tem 2 raras, 1 épica e 1 lendária.
 * - Nesta fase, épica e lendária também são desenhadas no código. Quando
 *   chegarem as artes do dono, entram no lugar sem mudar os ids.
 */

import { eventCarForFrame, eventCarFrame } from "./event-cars";

export type Rarity = "comum" | "rara" | "epica" | "lendaria";

export const RARITY_ORDER: Rarity[] = ["comum", "rara", "epica", "lendaria"];

export const RARITIES: Record<Rarity, { label: string }> = {
  comum: { label: "Comum" },
  rara: { label: "Rara" },
  epica: { label: "Épica" },
  lendaria: { label: "Lendária" },
};

/** Cor de cada raridade em "r,g,b" (as mesmas do `RarityTag`). */
export const RARITY_RGB: Record<Rarity, string> = {
  comum: "170,184,198",
  rara: "86,150,255",
  epica: "184,112,255",
  lendaria: "255,173,51",
};

/** Como a moldura é desenhada (ver `components/card-frame.tsx`). */
export type FramePattern =
  | "liso"
  | "zebra"
  | "xadrez"
  | "listras"
  | "faixa"
  | "pontilhado"
  | "vhs"
  | "cromo"
  | "ouro"
  | "base";

export type Frame = {
  id: string;
  name: string;
  rarity: Rarity;
  pattern: FramePattern;
  /** Cor principal e cor de apoio, em hex. */
  colors: [string, string];
  /** Selo da edição, como "Natal 2026". Comuns não têm. */
  stamp?: string;
};

const COMMON_PATTERNS: { pattern: FramePattern; name: string }[] = [
  { pattern: "liso", name: "Lisa" },
  { pattern: "zebra", name: "Zebra" },
  { pattern: "xadrez", name: "Bandeira" },
  { pattern: "listras", name: "Listras" },
  { pattern: "faixa", name: "Faixa" },
  { pattern: "pontilhado", name: "Pontilhada" },
];

const COMMON_COLORS: { id: string; name: string; colors: [string, string] }[] = [
  { id: "vermelha", name: "vermelha", colors: ["#e0242c", "#f4f1ea"] },
  { id: "azul", name: "azul", colors: ["#2563eb", "#f4f1ea"] },
  { id: "amarela", name: "amarela", colors: ["#f5c518", "#1a1a1a"] },
  { id: "verde", name: "verde", colors: ["#1fa463", "#f4f1ea"] },
];

/**
 * O padrão que vem com a conta: carta base e o hatch comum. Fica fora da coleção
 * (não sai em pacote) e é o que todo piloto usa até ganhar outro par.
 */
export const BASE_FRAME: Frame = {
  id: "base",
  name: "Largada",
  rarity: "comum",
  pattern: "base",
  colors: ["#e0242c", "#c5cedb"],
};

export const COMMON_FRAMES: Frame[] = COMMON_PATTERNS.flatMap(({ pattern, name }) =>
  COMMON_COLORS.map((color) => ({
    id: `c-${pattern}-${color.id}`,
    name: `${name} ${color.name}`,
    rarity: "comum" as const,
    pattern,
    colors: color.colors,
  })),
);

export type Edition = {
  id: string;
  /** Mês do ano (1 a 12) em que a edição vale. */
  month: number;
  name: string;
  /** Nome curto para o selo: "Natal" vira "Natal 2026". */
  stampName: string;
  colors: [string, string];
  /** Nomes das peças da edição. */
  pieces: { rara: [string, string]; epica: string; lendaria: string };
};

export const EDITIONS: Edition[] = [
  { id: "largada", month: 1, name: "Largada de Verão", stampName: "Largada", colors: ["#ff8a00", "#ffe066"], pieces: { rara: ["Sol de Janeiro", "Asfalto Quente"], epica: "Miragem", lendaria: "Primeira Volta" } },
  { id: "carnaval", month: 2, name: "Carnaval na Pista", stampName: "Carnaval", colors: ["#d6249f", "#22d3ee"], pieces: { rara: ["Confete", "Serpentina"], epica: "Abre-Alas", lendaria: "Rei da Folia" } },
  { id: "chuva", month: 3, name: "Chuva na Pista", stampName: "Chuva", colors: ["#3b82f6", "#a5b4fc"], pieces: { rara: ["Pneu de Chuva", "Spray"], epica: "Aquaplanagem", lendaria: "Mestre da Chuva" } },
  { id: "pitstop", month: 4, name: "Pit Stop de Outono", stampName: "Pit Stop", colors: ["#c2410c", "#fbbf24"], pieces: { rara: ["Macaco Hidráulico", "Troca Rápida"], epica: "Box Perfeito", lendaria: "Oito Segundos" } },
  { id: "turbo", month: 5, name: "Turbo de Maio", stampName: "Turbo", colors: ["#7c3aed", "#f472b6"], pieces: { rara: ["Pressão", "Válvula"], epica: "Overboost", lendaria: "Turbo Lag Zero" } },
  { id: "arraia", month: 6, name: "Arraiá do Asfalto", stampName: "Arraiá", colors: ["#ea580c", "#84cc16"], pieces: { rara: ["Bandeirinha", "Fogueira"], epica: "Quadrilha", lendaria: "Balão de Ouro" } },
  { id: "ferias", month: 7, name: "Férias no Box", stampName: "Férias", colors: ["#0ea5e9", "#fde047"], pieces: { rara: ["Garagem Aberta", "Estrada"], epica: "Pé na Areia", lendaria: "Volta ao Brasil" } },
  { id: "neon", month: 8, name: "Noite de Neon", stampName: "Neon", colors: ["#ec4899", "#06b6d4"], pieces: { rara: ["Letreiro", "Fita VHS"], epica: "Fliperama", lendaria: "Corrida Noturna" } },
  { id: "primavera", month: 9, name: "Primavera Cromada", stampName: "Primavera", colors: ["#16a34a", "#f9a8d4"], pieces: { rara: ["Ipê", "Para-choque"], epica: "Cromo Florido", lendaria: "Jardim de Ferro" } },
  { id: "feirao", month: 10, name: "Feirão de Outubro", stampName: "Feirão", colors: ["#dc2626", "#facc15"], pieces: { rara: ["Oferta", "Balão"], epica: "Megafone", lendaria: "Queima de Estoque" } },
  { id: "nitro", month: 11, name: "Black Nitro", stampName: "Black Nitro", colors: ["#111111", "#a3e635"], pieces: { rara: ["Fumaça", "Escapamento"], epica: "Nitro", lendaria: "Noite Preta" } },
  { id: "natal", month: 12, name: "Bandeirada de Natal", stampName: "Natal", colors: ["#b91c1c", "#16a34a"], pieces: { rara: ["Pisca-Pisca", "Laço"], epica: "Trenó Turbo", lendaria: "Bandeirada de Ouro" } },
];

/** "2026-12" vira a edição de dezembro de 2026. */
export function editionFor(month: string): { edition: Edition; year: number } {
  const [year, monthNumber] = month.split("-").map(Number);
  const edition = EDITIONS.find((item) => item.month === monthNumber) ?? EDITIONS[0];
  return { edition, year };
}

/** As 4 molduras de uma edição num ano. A raridade não muda com o ano. */
export function editionFrames(edition: Edition, year: number): Frame[] {
  const stamp = `${edition.stampName} ${year}`;
  const base = `e-${edition.id}-${year}`;
  const [main, accent] = edition.colors;
  return [
    { id: `${base}-r1`, name: edition.pieces.rara[0], rarity: "rara", pattern: "listras", colors: [main, accent], stamp },
    { id: `${base}-r2`, name: edition.pieces.rara[1], rarity: "rara", pattern: "xadrez", colors: [accent, main], stamp },
    { id: `${base}-ep`, name: edition.pieces.epica, rarity: "epica", pattern: "vhs", colors: [main, accent], stamp },
    { id: `${base}-le`, name: edition.pieces.lendaria, rarity: "lendaria", pattern: "ouro", colors: [main, accent], stamp },
  ];
}

/** Acha a moldura pelo id (par de carro, comum ou de qualquer edição e ano). */
export function getFrame(id: string): Frame | undefined {
  const car = eventCarForFrame(id);
  if (car) return eventCarFrame(car);
  if (id.startsWith("c-")) return COMMON_FRAMES.find((frame) => frame.id === id);
  const match = /^e-([a-z]+)-(\d{4})-(r1|r2|ep|le)$/.exec(id);
  if (!match) return undefined;
  const edition = EDITIONS.find((item) => item.id === match[1]);
  if (!edition) return undefined;
  return editionFrames(edition, Number(match[2])).find((frame) => frame.id === id);
}

/** Último dia da edição, para o "até 31 de dez". */
export function editionEndsOn(month: string): Date {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0);
}
