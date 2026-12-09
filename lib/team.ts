import { getAllMonthsNumbers } from "./card-data";
import { getSettingsFor } from "./default-settings";
import type { SellerNumbers } from "./score";
import { getClosedMonths, getCurrentMonth, getResults, getSellers, isGpClosed } from "./store";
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
  /** Fichas por carro, que entram na hora. */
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

/** Fichas que o chefe de equipe já ganhou: os GPs encerrados inteiros e os carros do GP de agora. */
export function managerEarnedFichas(): number {
  const closed = getClosedMonths().reduce((sum, month) => {
    const gp = teamGp(month);
    return sum + gp.carFichas + gp.bonusFichas;
  }, 0);
  const current = getCurrentMonth();
  return closed + (isGpClosed(current) ? 0 : teamGp(current).carFichas);
}

/** Os números de todos os vendedores em todos os GPs: a carta do chefe de equipe é a média da equipe. */
export function teamNumbers(): SellerNumbers[] {
  return getSellers().flatMap((seller) => getAllMonthsNumbers(seller.id));
}
