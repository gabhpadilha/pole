import { getDefaultSettings, getSellerNumbers } from "./card-data";
import { formatMoney, pluralize } from "./format";
import { STATS, type ScoreSettings, type StatKey, ruleScore, statValues } from "./score";
import { getStandings } from "./standings";
import { getCurrentMonth, getMonths, getResults, isGpClosed } from "./store";

/** Uma estatística do GP em andamento: o valor, a meta, o recorde e quanto falta. */
export type StatProgress = {
  key: StatKey;
  short: string;
  name: string;
  value: number;
  goal: number;
  record: number;
  /** De 0 a 100, pela regra da escola (meta 70, recorde 100). */
  score: number;
  weight: number;
  /** "faltam 3 carros para a meta", "meta batida", "recorde da loja". */
  status: string;
  show: (value: number) => string;
};

const SHOW: Record<StatKey, (value: number) => string> = {
  volume: (value) => pluralize(Math.round(value), "carro", "carros"),
  accessories: (value) => formatMoney(value),
  finance: (value) => `${Math.round(value)}%`,
  penetration: (value) => `${Math.round(value)}%`,
  ticket: (value) => formatMoney(value),
  constancy: (value) => pluralize(Math.round(value), "mês", "meses"),
};

function statusFor(key: StatKey, value: number, goal: number, record: number): string {
  if (value >= record) return "Recorde da loja";
  if (value >= goal) return `Meta batida · faltam ${SHOW[key](record - value)} para o recorde`;
  return `Faltam ${SHOW[key](goal - value)} para a meta`;
}

/** As 6 estatísticas de um GP, com a meta e o recorde das regras de hoje. */
export function statProgress(sellerId: string, month: string, settings: ScoreSettings = getDefaultSettings()): StatProgress[] {
  const values = statValues(getSellerNumbers(sellerId, month), settings);
  return STATS.map(({ key, short, name }) => {
    const { goal, record } = settings[key];
    const value = values[key];
    return {
      key,
      short,
      name,
      value,
      goal,
      record,
      score: ruleScore(value, settings[key]),
      weight: settings.weights[key] || 0,
      status: statusFor(key, value, goal, record),
      show: SHOW[key],
    };
  });
}

/** A nota do mês de cada GP, do mais antigo ao mais novo (o de agora vem marcado). */
export type ScorePoint = { month: string; score: number; position: number; isCurrent: boolean };

export function scoreSeries(sellerId: string): ScorePoint[] {
  const current = getCurrentMonth();
  return [...getMonths()]
    .sort()
    .flatMap((month) => {
      const row = getStandings(month, "score").find((item) => item.seller.id === sellerId);
      if (!row) return [];
      return [{ month, score: row.value, position: row.position, isCurrent: month === current && !isGpClosed(month) }];
    });
}

/** Totais da carreira para os números gerenciais. */
export type CareerTotals = {
  months: number;
  cars: number;
  accessories: number;
  financePercent: number;
  penetrationPercent: number;
  ticket: number;
  financeReturn: number;
  averageCars: number;
};

export function careerTotals(sellerId: string): CareerTotals {
  let months = 0;
  let cars = 0;
  let accessories = 0;
  let financed = 0;
  let withAccessories = 0;
  let financeReturn = 0;
  for (const month of getMonths()) {
    const result = getResults(month).get(sellerId);
    if (!result) continue;
    months += 1;
    cars += result.cars;
    accessories += result.accessories;
    financed += result.carsFinanced;
    withAccessories += result.carsWithAccessories;
    financeReturn += result.financeReturn;
  }
  return {
    months,
    cars,
    accessories,
    financePercent: cars ? (financed / cars) * 100 : 0,
    penetrationPercent: cars ? (withAccessories / cars) * 100 : 0,
    ticket: cars ? accessories / cars : 0,
    financeReturn,
    averageCars: months ? cars / months : 0,
  };
}
