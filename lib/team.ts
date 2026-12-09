import { getAllMonthsNumbers } from "./card-data";
import { getSettingsFor } from "./default-settings";
import type { SellerNumbers } from "./score";
import { type CareerTotals, careerTotals } from "./seller-stats";
import { getStandings } from "./standings";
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

/** Os números de todos os vendedores em todos os GPs: a carta do chefe de equipe é a média da equipe. */
export function teamNumbers(): SellerNumbers[] {
  return getSellers().flatMap((seller) => getAllMonthsNumbers(seller.id));
}

/** Um GP da equipe: a média da nota do mês, os carros contra a meta e as fichas do chefe. */
export type TeamPoint = TeamGp & { score: number; fichas: number; isCurrent: boolean };

/** A equipe GP a GP, do mais antigo ao mais novo (o de agora vem marcado). */
export function teamSeries(): TeamPoint[] {
  const current = getCurrentMonth();
  return [...getMonths()].sort().flatMap((month) => {
    const rows = getStandings(month, "score");
    if (rows.length === 0) return [];
    const gp = teamGp(month);
    const isCurrent = month === current && !gp.closed;
    const score = Math.round((rows.reduce((sum, row) => sum + row.value, 0) / rows.length) * 10) / 10;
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
