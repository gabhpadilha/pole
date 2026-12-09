import { CONSTANCY_MONTHS, type SellerNumbers } from "./score";
import { getStandings } from "./standings";
import { getSettingsFor } from "./default-settings";
import { getClosedMonths, getResults } from "./store";

/** A carta mostra o último GP que terminou: o do mês em andamento ainda está pela metade. Loja nova: nenhum. */
export function getCardMonth(): string | undefined {
  return getClosedMonths()[0];
}

export { getDefaultSettings } from "./default-settings";

export function getSellerNumbers(sellerId: string, month: string | undefined = getCardMonth()): SellerNumbers {
  if (!month) return { cars: 0, accessories: 0, carsWithAccessories: 0, carsFinanced: 0, recentCars: [] };
  const closedMonths = getClosedMonths();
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
    recentCars,
    settings: getSettingsFor(month),
  };
}

/** Os números de todos os GPs fechados, do mais novo ao mais antigo: a nota geral sai da média deles. */
export function getAllMonthsNumbers(sellerId: string): SellerNumbers[] {
  return getClosedMonths().map((month) => getSellerNumbers(sellerId, month));
}

/** Posição na corrida (nota do mês) de um GP. */
export function getCardPosition(sellerId: string, month: string | undefined = getCardMonth()): number {
  if (!month) return 0;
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
  const earlier = getClosedMonths().filter((closed) => closed < month);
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
  return getClosedMonths().map((month) => {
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
