import { getSettingsFor } from "./default-settings";
import { CONSTANCY_MONTHS, type ScoreSettings, type SellerNumbers, cardScore } from "./score";
import { type CareerTotals, careerTotals } from "./seller-stats";
import { getClosedMonths, getCurrentMonth, getMonths, getResults, getSellers, isGpClosed } from "./store";
import { MANAGER_FICHAS } from "./team-fichas";

export type TeamGp = {
  month: string;
  sellers: number;
  cars: number;
  /** A soma das metas de carros de todos os vendedores. */
  goal: number;
  onGoal: number;
  teamGoalHit: boolean;
  recordBroken: boolean;
  /** Fichas por carro: entram quando o GP é encerrado, junto com os bônus. */
  carFichas: number;
  /** Bônus do fim do GP (já garantidos pelo que foi vendido até agora). */
  bonusFichas: number;
  closed: boolean;
};

/** Como a equipe vai num GP e quanto isso rende ao chefe de equipe. */
export function teamGp(month: string = getCurrentMonth()): TeamGp {
  const settings = getSettingsFor(month);
  const sellers = getSellers();
  const results = getResults(month);
  let cars = 0;
  let onGoal = 0;
  let bestCars = 0;
  let bestAccessories = 0;
  for (const seller of sellers) {
    const result = results.get(seller.id);
    if (!result) continue;
    cars += result.cars;
    if (result.cars >= settings.volume.goal) onGoal += 1;
    bestCars = Math.max(bestCars, result.cars);
    bestAccessories = Math.max(bestAccessories, result.accessories);
  }
  const goal = sellers.length * settings.volume.goal;
  // O recorde que valia antes deste GP: o melhor mês de um vendedor nos GPs encerrados antes dele
  // (igual a private.bonus_equipe no banco).
  let beforeCars = -1;
  let beforeAccessories = -1;
  for (const closed of getClosedMonths()) {
    if (closed >= month) continue;
    for (const result of getResults(closed).values()) {
      beforeCars = Math.max(beforeCars, result.cars);
      beforeAccessories = Math.max(beforeAccessories, result.accessories);
    }
  }
  const recordBroken = (bestCars > 0 && bestCars > beforeCars) || (bestAccessories > 0 && bestAccessories > beforeAccessories);
  const teamGoalHit = goal > 0 && cars >= goal;

  return {
    month,
    sellers: sellers.length,
    cars,
    goal,
    onGoal,
    teamGoalHit,
    recordBroken,
    carFichas: cars * MANAGER_FICHAS.perCar,
    bonusFichas:
      onGoal * MANAGER_FICHAS.perSellerOnGoal +
      (teamGoalHit ? MANAGER_FICHAS.teamGoal : 0) +
      (recordBroken ? MANAGER_FICHAS.storeRecord : 0),
    closed: isGpClosed(month),
  };
}

/**
 * Fichas que o chefe de equipe já ganhou: só as dos GPs encerrados, com as vendas conferidas
 * (decisão do dono em 2026-12-10).
 */
export function managerEarnedFichas(): number {
  return getClosedMonths().reduce((sum, month) => {
    const gp = teamGp(month);
    return sum + gp.carFichas + gp.bonusFichas;
  }, 0);
}

/** As fichas do GP aberto (carros e bônus já garantidos): entram quando ele for encerrado. */
export function managerPendingFichas(): number {
  const current = getCurrentMonth();
  if (isGpClosed(current)) return 0;
  const gp = teamGp(current);
  return gp.carFichas + gp.bonusFichas;
}

/** A loja inteira num GP: a soma dos vendedores. */
function storeTotals(month: string) {
  const totals = { cars: 0, accessories: 0, carsWithAccessories: 0, carsFinanced: 0 };
  for (const result of getResults(month).values()) {
    totals.cars += result.cars;
    totals.accessories += result.accessories;
    totals.carsWithAccessories += result.carsWithAccessories;
    totals.carsFinanced += result.carsFinanced;
  }
  return totals;
}

/**
 * As regras do chefe de equipe num GP (decisão do dono em 2026-12-10): a meta é a soma das metas
 * dos vendedores (carros e R$ em acessórios); o recorde é o melhor mês da loja nos GPs encerrados
 * antes deste (sem histórico, a soma dos recordes). Os percentuais e o R$ por carro não se somam:
 * ficam com a meta e o recorde do vendedor. Os pesos são os mesmos.
 */
function teamSettings(month: string): ScoreSettings {
  const settings = getSettingsFor(month);
  const sellers = getSellers().length || 1;
  let bestCars = 0;
  let bestAccessories = 0;
  for (const closed of getClosedMonths()) {
    if (closed >= month) continue;
    const totals = storeTotals(closed);
    bestCars = Math.max(bestCars, totals.cars);
    bestAccessories = Math.max(bestAccessories, totals.accessories);
  }
  const scale = (rule: ScoreSettings["volume"], best: number) => {
    const goal = rule.goal * sellers;
    // O recorde precisa ficar acima da meta, senão a conta não tem faixa de 70 a 100.
    const record = best > goal ? best : rule.record * sellers;
    return { goal, record: Math.max(record, goal + 1) };
  };
  return {
    ...settings,
    volume: scale(settings.volume, bestCars),
    accessories: scale(settings.accessories, bestAccessories),
  };
}

/** Os números da loja num GP, com as regras do chefe: é o que a carta e a nota da equipe usam. */
export function teamMonthNumbers(month: string): SellerNumbers {
  const settings = teamSettings(month);
  const closed = getClosedMonths();
  const from = Math.max(0, closed.findIndex((item) => item === month));
  return {
    ...storeTotals(month),
    recentCars: closed.slice(from, from + CONSTANCY_MONTHS).map((item) => storeTotals(item).cars),
    settings,
  };
}

/** A loja em cada GP encerrado, do mais novo ao mais antigo: a nota geral do chefe é a média deles. */
export function teamNumbers(): SellerNumbers[] {
  return getClosedMonths().map(teamMonthNumbers);
}

/** Um GP da equipe: a nota da loja contra a meta da loja, os carros e as fichas do chefe. */
export type TeamPoint = TeamGp & { score: number; fichas: number; isCurrent: boolean };

/** A equipe GP a GP, do mais antigo ao mais novo (o de agora vem marcado). */
export function teamSeries(): TeamPoint[] {
  const current = getCurrentMonth();
  return [...getMonths()].sort().flatMap((month) => {
    if (getSellers().length === 0) return [];
    const gp = teamGp(month);
    const isCurrent = month === current && !gp.closed;
    const numbers = teamMonthNumbers(month);
    const score = Math.round(cardScore(numbers, numbers.settings ?? getSettingsFor(month)).overall * 10) / 10;
    return [{ ...gp, score, fichas: gp.carFichas + gp.bonusFichas, isCurrent }];
  });
}

/** Os totais da loja em todos os GPs: a soma dos vendedores de hoje. */
export function teamTotals(): CareerTotals {
  const all = getSellers().map((seller) => careerTotals(seller.id));
  const months = getMonths().length;
  const sum = (pick: (totals: CareerTotals) => number) => all.reduce((total, item) => total + pick(item), 0);
  const cars = sum((item) => item.cars);
  const accessories = sum((item) => item.accessories);
  const financed = sum((item) => (item.financePercent / 100) * item.cars);
  const withAccessories = sum((item) => (item.penetrationPercent / 100) * item.cars);
  return {
    months,
    cars,
    accessories,
    financePercent: cars ? (financed / cars) * 100 : 0,
    penetrationPercent: cars ? (withAccessories / cars) * 100 : 0,
    ticket: cars ? accessories / cars : 0,
    financeReturn: sum((item) => item.financeReturn),
    averageCars: months ? cars / months : 0,
  };
}
