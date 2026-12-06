import { MONTHLY_GOAL_CARS } from "./badges";
import { getResults } from "./data";
import { deliveredCount, evaluateGarage, toMonthFacts } from "./garage";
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
    carTicket: { goal: 110000, record: 150000 },
    accessories: { goal: 10000, record: records.accessories?.value ?? 20000 },
    finance: { goal: 50, record: 80 },
    penetration: { goal: 50, record: 90 },
    ticket: { goal: 800, record: 1500 },
    constancy: { goal: 4, record: CONSTANCY_MONTHS },
    // Carros (quantidade e ticket) pesam mais; F&I entra com peso menor. PEN, TKT e CON ficam só como estatística.
    weights: { volume: 50, carTicket: 15, accessories: 20, finance: 15, penetration: 0, ticket: 0, constancy: 0 },
  };
}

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

/** Posição na corrida de carros do GP da carta. */
export function getCardPosition(sellerId: string, month: string = CARD_MONTH): number {
  return getStandings(month, "cars").find((row) => row.seller.id === sellerId)?.position ?? 0;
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
