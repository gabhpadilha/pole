import { MONTHLY_GOAL_CARS } from "./badges";
import { getResults } from "./data";
import { CONSTANCY_MONTHS, type ScoreSettings, type SellerNumbers } from "./score";
import { getStandings } from "./standings";
import { closedMonths, getStoreRecords } from "./trophies";

/** A carta mostra o último GP encerrado: o do mês em andamento ainda está pela metade. */
export const CARD_MONTH = closedMonths[0];

/**
 * Regras padrão, até o gerente mudar: as metas da loja e os recordes da
 * história. No app de verdade, o recorde novo só passa a valer na virada do ano.
 */
export function getDefaultSettings(): ScoreSettings {
  const records = getStoreRecords();
  return {
    volume: { goal: MONTHLY_GOAL_CARS, record: records.cars?.value ?? MONTHLY_GOAL_CARS * 2 },
    accessories: { goal: 10000, record: records.accessories?.value ?? 20000 },
    penetration: { goal: 50, record: 90 },
    ticket: { goal: 800, record: 1500 },
    constancy: { goal: 4, record: CONSTANCY_MONTHS },
    carsWeight: 70,
  };
}

export function getSellerNumbers(sellerId: string, month: string = CARD_MONTH): SellerNumbers {
  const result = getResults(month).get(sellerId);
  const recentCars = closedMonths
    .slice(0, CONSTANCY_MONTHS)
    .map((closed) => getResults(closed).get(sellerId)?.cars ?? 0);
  return {
    cars: result?.cars ?? 0,
    accessories: result?.accessories ?? 0,
    carsWithAccessories: result?.carsWithAccessories ?? 0,
    recentCars,
  };
}

/** Posição na corrida de carros do GP da carta. */
export function getCardPosition(sellerId: string, month: string = CARD_MONTH): number {
  return getStandings(month, "cars").find((row) => row.seller.id === sellerId)?.position ?? 0;
}
