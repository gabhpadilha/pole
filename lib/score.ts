/**
 * A nota do Pole, igual nota de escola: bateu a meta, tirou 70; chegou no
 * recorde da loja, tirou 100. Entre os dois pontos, a nota sobe em linha reta.
 * Este arquivo só faz contas: roda no servidor e no navegador.
 */

/** A nota de quem bate a meta. */
export const GOAL_SCORE = 70;
/** A nota do recorde da loja. */
export const RECORD_SCORE = 100;

export type ScoreRule = { goal: number; record: number };

export type StatKey = "volume" | "accessories" | "penetration" | "ticket" | "constancy";

export type ScoreSettings = Record<StatKey, ScoreRule> & {
  /** Peso dos carros na nota da carta, de 0 a 100. Acessórios ficam com o resto. */
  carsWeight: number;
};

/** Quantos GPs encerrados entram na constância. */
export const CONSTANCY_MONTHS = 6;

export const STATS: { key: StatKey; short: string; name: string; unit: "cars" | "money" | "percent" | "months" }[] = [
  { key: "volume", short: "VOL", name: "Carros vendidos no mês", unit: "cars" },
  { key: "accessories", short: "ACE", name: "R$ em acessórios no mês", unit: "money" },
  { key: "penetration", short: "PEN", name: "% dos carros que saíram com acessório", unit: "percent" },
  { key: "ticket", short: "TKT", name: "R$ de acessório por carro", unit: "money" },
  { key: "constancy", short: "CON", name: `Meses com a meta de carros batida, dos últimos ${CONSTANCY_MONTHS}`, unit: "months" },
];

/** A regra da escola: 0 → meta vale de 0 a 70; meta → recorde, de 70 a 100; passou do recorde, 100. */
export function ruleScore(value: number, { goal, record }: ScoreRule): number {
  if (!(goal > 0) || !(record > goal)) return 0;
  if (value >= record) return RECORD_SCORE;
  if (value <= goal) return (Math.max(0, value) / goal) * GOAL_SCORE;
  return GOAL_SCORE + ((value - goal) / (record - goal)) * (RECORD_SCORE - GOAL_SCORE);
}

/** Os números crus de um vendedor num GP, tirados da planilha. */
export type SellerNumbers = {
  cars: number;
  accessories: number;
  carsWithAccessories: number;
  /** Carros dos últimos GPs encerrados, para a constância. */
  recentCars: number[];
};

export type StatValues = Record<StatKey, number>;

export function statValues(numbers: SellerNumbers, settings: ScoreSettings): StatValues {
  const { cars, accessories, carsWithAccessories, recentCars } = numbers;
  return {
    volume: cars,
    accessories,
    penetration: cars ? (carsWithAccessories / cars) * 100 : 0,
    ticket: cars ? accessories / cars : 0,
    constancy: recentCars.filter((value) => value >= settings.volume.goal).length,
  };
}

export type CardScore = { overall: number; stats: StatValues };

/** Nota da carta = carros × peso + acessórios × (100 − peso). As outras são estatísticas. */
export function cardScore(numbers: SellerNumbers, settings: ScoreSettings): CardScore {
  const values = statValues(numbers, settings);
  const stats = Object.fromEntries(
    STATS.map(({ key }) => [key, ruleScore(values[key], settings[key])]),
  ) as StatValues;
  const weight = Math.min(100, Math.max(0, settings.carsWeight)) / 100;
  const overall = stats.volume * weight + stats.accessories * (1 - weight);
  return { overall, stats };
}

/** A carta mostra números inteiros; 99,6 não vira 100, só o recorde tira 100. */
export function displayScore(score: number): number {
  return score >= RECORD_SCORE ? RECORD_SCORE : Math.min(99, Math.round(score));
}

function isRule(value: unknown): value is ScoreRule {
  if (typeof value !== "object" || value === null) return false;
  const { goal, record } = value as Record<string, unknown>;
  return typeof goal === "number" && typeof record === "number";
}

/** Lê as regras salvas pelo gerente; o que faltar ou vier quebrado fica com o padrão. */
export function parseSettings(raw: string | null, defaults: ScoreSettings): ScoreSettings {
  if (!raw) return defaults;
  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== "object" || saved === null) return defaults;
    const record = saved as Record<string, unknown>;
    const merged: ScoreSettings = { ...defaults };
    for (const { key } of STATS) {
      const rule = record[key];
      if (isRule(rule) && rule.goal > 0 && rule.record > rule.goal) merged[key] = rule;
    }
    if (typeof record.carsWeight === "number") merged.carsWeight = record.carsWeight;
    return merged;
  } catch {
    return defaults;
  }
}
