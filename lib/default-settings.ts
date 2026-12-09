import { CONSTANCY_MONTHS, type ScoreSettings } from "./score";
import { getCurrentMonth, parseSavedRules, savedRulesFor } from "./store";
import { getStoreRecords } from "./trophies";

/** Meta mensal de carros da loja (fictícia até o gerente definir a real em Regras). */
export const MONTHLY_GOAL_CARS = 12;

/**
 * Regras padrão, até o gerente mudar: as metas da loja e os recordes da história. Com month, o
 * recorde é o que valia durante aquele GP (o dos GPs de antes dele): um recorde novo não muda a
 * nota de um GP já encerrado.
 */
export function baseSettings(month?: string): ScoreSettings {
  const records = getStoreRecords(month);
  return {
    volume: { goal: MONTHLY_GOAL_CARS, record: records.cars?.value ?? MONTHLY_GOAL_CARS * 2 },
    accessories: { goal: 10000, record: records.accessories?.value ?? 20000 },
    finance: { goal: 50, record: 80 },
    penetration: { goal: 50, record: 90 },
    ticket: { goal: 800, record: 1500 },
    constancy: { goal: 4, record: CONSTANCY_MONTHS },
    // Pilares: Carros 65% (quantidade 65), Acessórios 20% (R$ 10 + % com acessório 5 + R$ por carro 5), F&I 15%. CON fica só como estatística.
    weights: { volume: 65, accessories: 10, finance: 15, penetration: 5, ticket: 5, constancy: 0 },
  };
}

/** As regras que valiam num GP: a última que o gerente salvou até aquele mês, ou a padrão. */
export function getSettingsFor(month: string): ScoreSettings {
  return parseSavedRules(savedRulesFor(month), baseSettings(month));
}

/** As regras de hoje (as do GP atual): é o que as telas usam. */
export function getDefaultSettings(): ScoreSettings {
  return getSettingsFor(getCurrentMonth());
}
