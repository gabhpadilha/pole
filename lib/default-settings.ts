import { MONTHLY_GOAL_CARS } from "./badges";
import { CONSTANCY_MONTHS, type ScoreSettings } from "./score";
import { getStoreRecords } from "./trophies";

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
    // Pilares: Carros 65% (quantidade 45 + ticket 20), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5), F&I 15%. PEN, TKT e CON ficam só como estatística.
    weights: { volume: 45, carTicket: 20, accessories: 10, finance: 15, penetration: 5, ticket: 5, constancy: 0 },
  };
}
