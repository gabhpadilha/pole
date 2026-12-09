/**
 * Economia do jogo (plano aprovado em `docs/plano-gamificacao.md`).
 *
 * Só contas e regras: roda no servidor e no navegador. O saldo, as missões e a
 * abertura dos pacotes valem no banco (`supabase/migrations`, funções `meu_saldo`,
 * `minhas_missoes`, `abrir_pacote`); `lib/economy-server.ts` junta tudo para a tela.
 */
import { type Frame, RARITIES, type Rarity } from "./skins";
import { eventFrames } from "./event-cars";
import type { MonthResult } from "./types";

export const FICHAS = {
  car: 10,
  withAccessory: 5,
  financed: 5,
  /** Sugestão de fichas por missão quando o gerente liga as missões. */
  mission: 20,
} as const;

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

export type MissionKind = "cars" | "withAccessory" | "financed" | "accessories";

export type Mission = {
  id: string;
  kind: MissionKind;
  title: string;
  target: number;
  progress: number;
  done: boolean;
  /** Fichas que a missão paga, definidas pelo gerente. */
  fichas: number;
};

const MISSION_TEXT: Record<MissionKind, (target: number) => string> = {
  cars: (n) => `Vender ${n} ${n === 1 ? "carro" : "carros"}`,
  withAccessory: (n) => `${n} ${n === 1 ? "carro" : "carros"} com acessório`,
  financed: (n) => `${n} ${n === 1 ? "carro financiado" : "carros financiados"} na loja`,
  accessories: (n) => `R$ ${n.toLocaleString("pt-BR")} em acessórios`,
};

export function pick(result: MonthResult, kind: MissionKind): number {
  if (kind === "cars") return result.cars;
  if (kind === "withAccessory") return result.carsWithAccessories;
  if (kind === "financed") return result.carsFinanced;
  return result.accessories;
}

export const MISSION_KINDS: MissionKind[] = ["cars", "withAccessory", "financed", "accessories"];

export function isMissionKind(value: string): value is MissionKind {
  return (MISSION_KINDS as string[]).includes(value);
}

/** Uma missão pronta para a tela. */
export function makeMission(id: string, kind: MissionKind, target: number, progress: number, fichas: number): Mission {
  const clamped = Math.min(target, progress);
  return { id, kind, title: MISSION_TEXT[kind](target), target, progress: clamped, done: clamped >= target, fichas };
}

/** Uma missão que o gerente ligou: a meta da semana (igual para a equipe toda) e as fichas que paga. */
export type MissionRule = { kind: MissionKind; target: number; fichas: number };

/**
 * Missões da semana, nas mãos do gerente (2026-12-10). Desligadas, ninguém vê missão.
 * Sem configurar, ficam desligadas.
 */
export type MissionSettings = { enabled: boolean; rules: MissionRule[] };

export const MISSIONS_OFF: MissionSettings = { enabled: false, rules: [] };

/** O nome de cada desafio na tela de Regras. */
export const MISSION_LABELS: Record<MissionKind, string> = {
  cars: "Carros vendidos",
  withAccessory: "Carros com acessório",
  financed: "Carros financiados na loja",
  accessories: "R$ em acessórios",
};

/** O que aparece quando o gerente marca um desafio pela primeira vez. */
export const MISSION_SUGGESTIONS: Record<MissionKind, MissionRule> = {
  cars: { kind: "cars", target: 4, fichas: FICHAS.mission },
  withAccessory: { kind: "withAccessory", target: 2, fichas: FICHAS.mission },
  financed: { kind: "financed", target: 2, fichas: FICHAS.mission },
  accessories: { kind: "accessories", target: 3000, fichas: FICHAS.mission },
};

/** Limites que o banco também confere. */
export const MISSION_LIMITS = { maxTarget: 1_000_000, maxFichas: 200 } as const;

export function isValidMissionRule(rule: MissionRule): boolean {
  return (
    Number.isInteger(rule.target) &&
    rule.target > 0 &&
    rule.target <= MISSION_LIMITS.maxTarget &&
    Number.isInteger(rule.fichas) &&
    rule.fichas > 0 &&
    rule.fichas <= MISSION_LIMITS.maxFichas
  );
}

/** Lê a configuração salva; qualquer coisa estranha vira "desligadas". */
export function parseMissionSettings(enabled: unknown, rules: unknown): MissionSettings {
  if (!Array.isArray(rules)) return MISSIONS_OFF;
  const parsed: MissionRule[] = [];
  for (const item of rules) {
    if (typeof item !== "object" || item === null) continue;
    const { kind, target, fichas } = item as Record<string, unknown>;
    if (typeof kind !== "string" || !isMissionKind(kind) || parsed.some((rule) => rule.kind === kind)) continue;
    if (typeof target !== "number" || typeof fichas !== "number") continue;
    const rule = { kind, target, fichas };
    if (isValidMissionRule(rule)) parsed.push(rule);
  }
  return { enabled: enabled === true && parsed.length > 0, rules: parsed };
}

// ---------- Pacotes ----------

/**
 * Um pacote por raridade (decisão do dono em 2026-12-08: nada de loot box). A sorte é só
 * qual carro daquela raridade vem, e sai sempre um que o piloto ainda não tem. Os carros
 * de todos os eventos ficam no pacote (cumulativo) e as fichas não vencem.
 */
export const PACK_PRICES: Record<Rarity, number> = { comum: 60, rara: 150, epica: 400, lendaria: 800 };

/** Nome do pacote de cada raridade ("Pacote Raro"). */
export const PACK_NAMES: Record<Rarity, string> = { comum: "Comum", rara: "Raro", epica: "Épico", lendaria: "Lendário" };

export type Pack = {
  id: string;
  name: string;
  description: string;
  /** 0 para os pacotes de presente (boas-vindas, pódio). */
  price: number;
  /** A raridade do carro que vem. */
  rarity: Rarity;
};

export function rarityPack(rarity: Rarity): Pack {
  return {
    id: `pacote-${rarity}`,
    name: `Pacote ${PACK_NAMES[rarity]}`,
    description: `1 carro ${RARITIES[rarity].label.toLowerCase()} com a carta`,
    price: PACK_PRICES[rarity],
    rarity,
  };
}

export const WELCOME_PACK: Pack = {
  id: "boas-vindas",
  name: "Pacote de boas-vindas",
  description: "Presente de largada · 1 carro raro",
  price: 0,
  rarity: "rara",
};

/** Prêmio do pódio de um GP fechado: P1 ganha um pacote Épico, P2 e P3 um Raro. */
export function podiumPack(month: string, position: number): Pack | undefined {
  if (position < 1 || position > 3) return undefined;
  const rarity: Rarity = position === 1 ? "epica" : "rara";
  return {
    id: `podio-${month}`,
    name: `Prêmio do pódio · P${position}`,
    description: `Pacote ${PACK_NAMES[rarity]}`,
    price: 0,
    rarity,
  };
}

/** Todos os carros (com a carta) que podem sair no pacote de uma raridade. */
export function packPool(rarity: Rarity): Frame[] {
  return eventFrames(rarity);
}

/** Os carros do pacote que o piloto ainda não tem. */
export function missingFrames(state: EconomyState, rarity: Rarity): Frame[] {
  return packPool(rarity).filter((frame) => (state.collection[frame.id] ?? 0) === 0);
}

/**
 * Sorteia o carro do pacote: um que o piloto ainda não tem. Com a raridade completa (só
 * acontece num presente, porque a loja não vende), vem um repetido, que vira fichas.
 * Sem carro nenhum nessa raridade ainda, devolve undefined.
 */
export function rollPack(pack: Pack, state: EconomyState, random: () => number = Math.random): Frame | undefined {
  const missing = missingFrames(state, pack.rarity);
  const pool = missing.length > 0 ? missing : packPool(pack.rarity);
  return pool[Math.floor(random() * pool.length)];
}

// ---------- Estado do piloto ----------

export type EconomyState = {
  /** Fichas gastas em pacotes. */
  spent: number;
  /** Fichas devolvidas por repetidas. */
  refunds: number;
  /** Moldura (par carro + carta) → quantas vezes já saiu. */
  collection: Record<string, number>;
  /** Pacotes de presente já abertos. */
  opened: string[];
  /** Par ativo (carro e carta), ou null para o padrão. */
  equipped: string | null;
};

export const EMPTY_ECONOMY: EconomyState = {
  spent: 0,
  refunds: 0,
  collection: {},
  opened: [],
  equipped: null,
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

/** Abre o pacote: carro novo entra na coleção; repetido vira metade do preço do pacote em fichas. */
export function applyPack(state: EconomyState, pack: Pack, frame: Frame): { state: EconomyState; reveal: RevealItem } {
  const duplicate = (state.collection[frame.id] ?? 0) > 0;
  const refund = duplicate ? PACK_PRICES[pack.rarity] / 2 : 0;
  return {
    state: {
      ...state,
      collection: { ...state.collection, [frame.id]: (state.collection[frame.id] ?? 0) + 1 },
      refunds: state.refunds + refund,
      spent: state.spent + pack.price,
      opened: pack.price === 0 ? [...state.opened, pack.id] : state.opened,
    },
    reveal: { frame, duplicate, refund },
  };
}
