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

export type StatKey = "volume" | "accessories" | "finance" | "penetration" | "ticket" | "constancy";

export type ScoreSettings = Record<StatKey, ScoreRule> & {
  /** Peso de cada estatística na nota da carta, em %. Somam 100; peso 0 = só estatística. */
  weights: Record<StatKey, number>;
};

/** Quantos GPs encerrados entram na constância. */
export const CONSTANCY_MONTHS = 6;

export const STATS: { key: StatKey; short: string; name: string; unit: "cars" | "money" | "percent" | "months" }[] = [
  { key: "volume", short: "VOL", name: "Carros vendidos no mês", unit: "cars" },
  { key: "accessories", short: "ACE", name: "R$ em acessórios no mês", unit: "money" },
  { key: "finance", short: "FIN", name: "% dos carros vendidos com financiamento (F&I)", unit: "percent" },
  { key: "penetration", short: "PEN", name: "% dos carros que saíram com acessório", unit: "percent" },
  { key: "ticket", short: "APC", name: "R$ de acessório por carro", unit: "money" },
  { key: "constancy", short: "CON", name: `Meses com a meta de carros batida, dos últimos ${CONSTANCY_MONTHS}`, unit: "months" },
];

export type PillarKey = "cars" | "extras" | "finance";

/**
 * A carta mostra 3 pilares; cada um junta estatísticas parecidas. A conta
 * continua com todas: o pilar é a média das suas estatísticas, cada uma com
 * o seu peso, e vale na nota a soma dos pesos delas.
 */
export const PILLARS: { key: PillarKey; short: string; name: string; stats: StatKey[] }[] = [
  { key: "cars", short: "CAR", name: "Carros", stats: ["volume"] },
  { key: "extras", short: "ACE", name: "Acessórios", stats: ["accessories", "penetration", "ticket"] },
  { key: "finance", short: "F&I", name: "F&I", stats: ["finance"] },
];

export type PillarScore = { key: PillarKey; short: string; name: string; score: number; weight: number };

/** Nota e peso de cada pilar. Pilar sem peso nenhum fica com a média simples, só para mostrar. */
export function pillarScores(stats: StatValues, weights: Record<StatKey, number>): PillarScore[] {
  return PILLARS.map(({ key, short, name, stats: keys }) => {
    const weight = keys.reduce((sum, stat) => sum + Math.max(0, weights[stat] || 0), 0);
    const score = weight
      ? keys.reduce((sum, stat) => sum + stats[stat] * Math.max(0, weights[stat] || 0), 0) / weight
      : keys.reduce((sum, stat) => sum + stats[stat], 0) / keys.length;
    return { key, short, name, score, weight };
  });
}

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
  /** Quantos desses carros saíram financiados pela loja (F&I). */
  carsFinanced: number;
  /** Carros dos últimos GPs encerrados, para a constância. */
  recentCars: number[];
  /**
   * As regras que valiam no GP destes números. GP encerrado fica com a regra dele: mudar a regra
   * só mexe no GP aberto (decisão do dono em 2026-12-10). Sem isso, vale a regra passada à conta.
   */
  settings?: ScoreSettings;
};

export type StatValues = Record<StatKey, number>;

export function statValues(numbers: SellerNumbers, settings: ScoreSettings): StatValues {
  const { cars, accessories, carsWithAccessories, carsFinanced, recentCars } = numbers;
  return {
    volume: cars,
    accessories,
    finance: cars ? (carsFinanced / cars) * 100 : 0,
    penetration: cars ? (carsWithAccessories / cars) * 100 : 0,
    ticket: cars ? accessories / cars : 0,
    constancy: recentCars.filter((value) => value >= settings.volume.goal).length,
  };
}

export type CardScore = { overall: number; stats: StatValues; pillars: PillarScore[] };

/** Soma dos pesos (o formulário exige 100; a conta divide pela soma para não quebrar). */
export function totalWeight(weights: Record<StatKey, number>): number {
  return STATS.reduce((sum, { key }) => sum + Math.max(0, weights[key] || 0), 0);
}

/** Nota da carta = média das estatísticas, cada uma com o seu peso. Peso 0 fica só como estatística. */
export function cardScore(numbers: SellerNumbers, fallback: ScoreSettings): CardScore {
  const settings = numbers.settings ?? fallback;
  const values = statValues(numbers, settings);
  const stats = Object.fromEntries(
    STATS.map(({ key }) => [key, ruleScore(values[key], settings[key])]),
  ) as StatValues;
  const total = totalWeight(settings.weights);
  const overall = total
    ? STATS.reduce((sum, { key }) => sum + stats[key] * Math.max(0, settings.weights[key] || 0), 0) / total
    : 0;
  return { overall, stats, pillars: pillarScores(stats, settings.weights) };
}

/**
 * Nota geral = média das notas do mês (uma por GP fechado), cada GP com a regra dele. Os 3 números
 * da carta (CAR, ACE, F&I) também saem pela média dos GPs, então batem com a nota geral.
 */
export function averageScore(months: SellerNumbers[], settings: ScoreSettings): CardScore {
  const scores = months.map((numbers) => cardScore(numbers, settings));
  const count = scores.length || 1;
  const average = (pick: (score: CardScore) => number) => scores.reduce((sum, score) => sum + pick(score), 0) / count;
  const stats = Object.fromEntries(STATS.map(({ key }) => [key, average((score) => score.stats[key])])) as StatValues;
  const pillars = scores.length
    ? scores[0].pillars.map((pillar, index) => ({ ...pillar, score: average((score) => score.pillars[index].score) }))
    : pillarScores(stats, settings.weights);
  return { overall: average((score) => score.overall), stats, pillars };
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
    const weights = record.weights;
    if (typeof weights === "object" && weights !== null) {
      const saved = weights as Record<string, unknown>;
      const next = { ...defaults.weights };
      for (const { key } of STATS) {
        const value = saved[key];
        if (typeof value === "number" && value >= 0) next[key] = value;
      }
      if (totalWeight(next) === 100) merged.weights = next;
    }
    return merged;
  } catch {
    return defaults;
  }
}
