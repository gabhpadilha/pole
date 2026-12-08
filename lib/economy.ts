/**
 * Economia do jogo (plano aprovado em `docs/plano-gamificacao.md`).
 *
 * Protótipo: as fichas ganhas saem das vendas fictícias do GP atual e das
 * missões da semana; o que foi gasto, a coleção e os pacotes abertos ficam
 * no aparelho (`hooks/use-economy.ts`). No app de verdade, tudo vai pro banco.
 */
import { CURRENT_MONTH, DEMO_TODAY, type MonthResult, getResults } from "./data";
import {
  COMMON_FRAMES,
  type Frame,
  RARITIES,
  RARITY_ORDER,
  type Rarity,
  editionFor,
  editionFrames,
} from "./skins";
import { eventFrames } from "./event-cars";
import { closedMonths } from "./trophies";

export const FICHAS = {
  car: 10,
  withAccessory: 5,
  financed: 5,
  mission: 20,
} as const;

export const PACK_PRICE = 100;
export const ITEMS_PER_PACK = 3;

/** Fichas que as vendas de um mês renderam. */
export function salesFichas(result: MonthResult | undefined): number {
  if (!result) return 0;
  return (
    result.cars * FICHAS.car +
    result.carsWithAccessories * FICHAS.withAccessory +
    result.carsFinanced * FICHAS.financed
  );
}

// ---------- Missões da semana ----------

type MissionKind = "cars" | "withAccessory" | "financed" | "accessories";

export type Mission = {
  id: string;
  kind: MissionKind;
  title: string;
  target: number;
  progress: number;
  done: boolean;
};

const MISSION_TEXT: Record<MissionKind, (target: number) => string> = {
  cars: (n) => `Vender ${n} ${n === 1 ? "carro" : "carros"}`,
  withAccessory: (n) => `${n} ${n === 1 ? "carro" : "carros"} com acessório`,
  financed: (n) => `${n} ${n === 1 ? "carro financiado" : "carros financiados"} na loja`,
  accessories: (n) => `R$ ${n.toLocaleString("pt-BR")} em acessórios`,
};

const MISSION_KINDS: MissionKind[] = ["cars", "withAccessory", "financed", "accessories"];

function pick(result: MonthResult, kind: MissionKind): number {
  if (kind === "cars") return result.cars;
  if (kind === "withAccessory") return result.carsWithAccessories;
  if (kind === "financed") return result.carsFinanced;
  return result.accessories;
}

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

/** Segunda-feira da semana de "hoje". */
export function weekStart(today: Date = DEMO_TODAY): Date {
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return monday;
}

/** Fim da semana (domingo), para o "renovam na segunda". */
export function weekEnd(today: Date = DEMO_TODAY): Date {
  const sunday = weekStart(today);
  sunday.setDate(sunday.getDate() + 6);
  return sunday;
}

/**
 * As 3 missões da semana de um vendedor. Sorteio fixo por vendedor e semana,
 * alvo de cerca de 1/4 da média mensal dele nos GPs fechados (mínimo 1).
 */
export function weeklyMissions(sellerId: string, today: Date = DEMO_TODAY): Mission[] {
  const monday = weekStart(today);
  const weekId = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
  const seed = hash(`${sellerId}:${weekId}`);

  // Embaralha os modelos com a semente e fica com 3.
  const kinds = [...MISSION_KINDS]
    .map((kind, index) => ({ kind, order: hash(`${seed}:${index}`) }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 3)
    .map((item) => item.kind);

  const history = closedMonths
    .map((month) => getResults(month).get(sellerId))
    .filter((result): result is MonthResult => Boolean(result));
  const current = getResults(CURRENT_MONTH).get(sellerId);

  // Protótipo: a semana é a parte do mês corrido que caiu de segunda até hoje.
  const daysThisWeek = Math.min(today.getDate(), Math.round((today.getTime() - monday.getTime()) / 86_400_000) + 1);
  const weekShare = daysThisWeek / today.getDate();

  return kinds.map((kind) => {
    const average = history.length
      ? history.reduce((sum, result) => sum + pick(result, kind), 0) / history.length
      : 0;
    const target =
      kind === "accessories"
        ? Math.max(500, Math.round(average / 4 / 500) * 500)
        : Math.max(1, Math.round(average / 4));
    const monthValue = current ? pick(current, kind) : 0;
    const progress = Math.min(target, Math.floor(monthValue * weekShare));
    return {
      id: `${weekId}-${kind}`,
      kind,
      title: MISSION_TEXT[kind](target),
      target,
      progress,
      done: progress >= target,
    };
  });
}

// ---------- Pacotes ----------

export type Pack = {
  id: string;
  name: string;
  description: string;
  /** 0 para os pacotes de presente (boas-vindas, pódio). */
  price: number;
  /** O último item sai com pelo menos esta raridade. */
  guaranteed?: Rarity;
};

export function editionPack(month: string = CURRENT_MONTH): Pack {
  const { edition, year } = editionFor(month);
  return {
    id: `edicao-${edition.id}-${year}`,
    name: `Pacote ${edition.name}`,
    description: `${ITEMS_PER_PACK} molduras`,
    price: PACK_PRICE,
  };
}

export const WELCOME_PACK: Pack = {
  id: "boas-vindas",
  name: "Pacote de boas-vindas",
  description: "Presente de largada · 1 rara garantida",
  price: 0,
  guaranteed: "rara",
};

/** Prêmio do pódio de um GP fechado: P1 ganha épica garantida, P2 e P3 rara. */
export function podiumPack(month: string, position: number): Pack | undefined {
  if (position < 1 || position > 3) return undefined;
  return {
    id: `podio-${month}`,
    name: `Prêmio do pódio · P${position}`,
    description: position === 1 ? "1 épica garantida" : "1 rara garantida",
    price: 0,
    guaranteed: position === 1 ? "epica" : "rara",
  };
}

/** Vácuo (a Garra do Cancha): cada pacote aberto enche 1; a cada SLIPSTREAM_GOAL sai um Pacote Lendário (ideia copiada do Cancha). */
export const SLIPSTREAM_GOAL = 10;

export function slipstreamPack(number: number): Pack {
  return {
    id: `vacuo-${number}`,
    name: "Pacote Lendário",
    description: "Vácuo completo · 1 lendária garantida",
    price: 0,
    guaranteed: "lendaria",
  };
}

export function isSlipstreamPack(pack: Pack): boolean {
  return pack.id.startsWith("vacuo-");
}

/** Barra do Vácuo e os Pacotes Lendários ganhos que ainda não foram abertos. */
export function slipstreamStatus(state: EconomyState): { current: number; goal: number; sealed: Pack[] } {
  const earned = Math.floor(state.slipstream / SLIPSTREAM_GOAL);
  const sealed = Array.from({ length: earned }, (_, index) => slipstreamPack(index + 1)).filter(
    (pack) => !state.opened.includes(pack.id),
  );
  return { current: state.slipstream % SLIPSTREAM_GOAL, goal: SLIPSTREAM_GOAL, sealed };
}

function rollRarity(random: () => number): Rarity {
  let roll = random() * 100;
  for (const rarity of [...RARITY_ORDER].reverse()) {
    roll -= RARITIES[rarity].chance;
    if (roll < 0) return rarity;
  }
  return "comum";
}

function atLeast(rarity: Rarity, floor: Rarity | undefined): Rarity {
  if (!floor) return rarity;
  return RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf(floor) ? rarity : floor;
}

function framesOf(rarity: Rarity, month: string): Frame[] {
  // Comum e rara: os pares carro + carta da Temporada 90. Épica e lendária ficam com as
  // molduras provisórias da edição até os pares delas chegarem do Gemini.
  if (rarity === "comum" || rarity === "rara") return eventFrames(rarity);
  const { edition, year } = editionFor(month);
  return editionFrames(edition, year).filter((frame) => frame.rarity === rarity);
}

/** Sorteia os itens de um pacote: comuns e raras são pares de carro, épicas e lendárias saem da edição do mês. */
export function rollPack(
  pack: Pack,
  random: () => number = Math.random,
  month: string = CURRENT_MONTH,
): Frame[] {
  return Array.from({ length: ITEMS_PER_PACK }, (_, index) => {
    const last = index === ITEMS_PER_PACK - 1;
    const rarity = last ? atLeast(rollRarity(random), pack.guaranteed) : rollRarity(random);
    const pool = framesOf(rarity, month);
    return pool[Math.floor(random() * pool.length)] ?? COMMON_FRAMES[0];
  });
}

// ---------- O que fica no aparelho ----------

export type EconomyState = {
  /** Fichas gastas em pacotes. */
  spent: number;
  /** Fichas devolvidas por repetidas. */
  refunds: number;
  /** Moldura → quantas vezes já saiu. */
  collection: Record<string, number>;
  /** Pacotes de presente já abertos. */
  opened: string[];
  /** Moldura na carta, ou null para a padrão. */
  equipped: string | null;
  /** Pacotes abertos que contam para o Vácuo (o Pacote Lendário não conta). */
  slipstream: number;
};

export const EMPTY_ECONOMY: EconomyState = {
  spent: 0,
  refunds: 0,
  collection: {},
  opened: [],
  equipped: null,
  slipstream: 0,
};

export function parseEconomy(raw: string | null): EconomyState {
  if (!raw) return EMPTY_ECONOMY;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return EMPTY_ECONOMY;
    return { ...EMPTY_ECONOMY, ...(value as Partial<EconomyState>) };
  } catch {
    return EMPTY_ECONOMY;
  }
}

export type RevealItem = { frame: Frame; duplicate: boolean; refund: number };

/** Abre o pacote: novas entram na coleção, repetidas viram fichas. */
export function applyPack(
  state: EconomyState,
  pack: Pack,
  items: Frame[],
): { state: EconomyState; reveal: RevealItem[] } {
  const collection = { ...state.collection };
  let refunds = state.refunds;
  const reveal = items.map((frame) => {
    const duplicate = (collection[frame.id] ?? 0) > 0;
    collection[frame.id] = (collection[frame.id] ?? 0) + 1;
    const refund = duplicate ? RARITIES[frame.rarity].refund : 0;
    refunds += refund;
    return { frame, duplicate, refund };
  });
  return {
    state: {
      ...state,
      collection,
      refunds,
      spent: state.spent + pack.price,
      opened: pack.price === 0 ? [...state.opened, pack.id] : state.opened,
      slipstream: isSlipstreamPack(pack) ? state.slipstream : state.slipstream + 1,
    },
    reveal,
  };
}
