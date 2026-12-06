import { getResults } from "./data";
import { deliveredCount, evaluateGarage, toMonthFacts } from "./garage";
import { CONSTANCY_MONTHS, type SellerNumbers } from "./score";
import { getDefaultSettings } from "./default-settings";
import { getStandings } from "./standings";
import { closedMonths } from "./trophies";

/** A carta mostra o último GP encerrado: o do mês em andamento ainda está pela metade. */
export const CARD_MONTH = closedMonths[0];

export { getDefaultSettings } from "./default-settings";

export function getSellerNumbers(sellerId: string, month: string = CARD_MONTH): SellerNumbers {
  const result = getResults(month).get(sellerId);
  const from = Math.max(0, closedMonths.findIndex((closed) => closed === month));
  const recentCars = closedMonths
    .slice(from, from + CONSTANCY_MONTHS)
    .map((closed) => getResults(closed).get(sellerId)?.cars ?? 0);
  return {
    cars: result?.cars ?? 0,
    accessories: result?.accessories ?? 0,
    carsWithAccessories: result?.carsWithAccessories ?? 0,
    carsFinanced: result?.carsFinanced ?? 0,
    carsRevenue: result?.carsRevenue ?? 0,
    recentCars,
  };
}

/** Os números de todos os GPs fechados, do mais novo ao mais antigo: a nota geral sai da média deles. */
export function getAllMonthsNumbers(sellerId: string): SellerNumbers[] {
  return closedMonths.map((month) => getSellerNumbers(sellerId, month));
}

/** Posição na corrida (nota do mês) de um GP. */
export function getCardPosition(sellerId: string, month: string = CARD_MONTH): number {
  return getStandings(month, "score").find((row) => row.seller.id === sellerId)?.position ?? 0;
}

export type CardMonth = {
  month: string;
  position: number;
  numbers: SellerNumbers;
  /** Quebrou um recorde da loja (carros ou acessórios) neste GP. */
  isStoreRecord: boolean;
};

/** O maior mês da loja antes de cada GP: é o que precisa ser batido para quebrar o recorde. */
function recordsBefore(month: string) {
  const earlier = closedMonths.filter((closed) => closed < month);
  let cars = 0;
  let accessories = 0;
  for (const closed of earlier) {
    for (const result of getResults(closed).values()) {
      cars = Math.max(cars, result.cars);
      accessories = Math.max(accessories, result.accessories);
    }
  }
  return { hasHistory: earlier.length > 0, cars, accessories };
}

/** Uma carta por GP encerrado, do mais novo ao mais antigo: a galeria do vendedor. */
export function getCardHistory(sellerId: string): CardMonth[] {
  return closedMonths.map((month) => {
    const numbers = getSellerNumbers(sellerId, month);
    const before = recordsBefore(month);
    return {
      month,
      position: getCardPosition(sellerId, month),
      numbers,
      isStoreRecord:
        before.hasHistory && (numbers.cars > before.cars || numbers.accessories > before.accessories),
    };
  });
}

/** Carros conquistados com as regras padrão: o contador da aba Garagem, no servidor. */
export function getDeliveredCount(sellerId: string): number {
  const settings = getDefaultSettings();
  const facts = toMonthFacts(getCardHistory(sellerId), settings);
  return deliveredCount(evaluateGarage(facts, { cars: settings.volume.goal, accessories: settings.accessories.goal }));
}
