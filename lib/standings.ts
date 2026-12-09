import { ACCESSORIES_PER_SQUARE } from "./constants";
import { getSettingsFor } from "./default-settings";
import { getResults, getSellers, getYesterdayResults } from "./store";
import type { MonthResult, Seller } from "./types";
import { RECORD_SCORE, cardScore, displayScore } from "./score";

/** "score" é a corrida principal (nota do mês); carros e acessórios ficam como classificações à parte. */
export type Race = "score" | "cars" | "accessories";

export type StandingRow = {
  seller: Seller;
  position: number;
  value: number;
  /** Quanto falta para o líder (0 no líder). */
  gapToLeader: number;
  /** Posições ganhas desde ontem (só no GP atual). */
  gained: number;
  /** Casas andadas no circuito. */
  squares: number;
};

/** Nota do mês, com as regras que valiam naquele GP. */
export function monthScore(result: MonthResult): number {
  const numbers = { ...result, recentCars: [] };
  return displayScore(cardScore(numbers, getSettingsFor(result.month)).overall);
}

/**
 * Nota do mês da classificação, com uma casa decimal: é ela que ordena o GP,
 * então 79,4 fica na frente de 79,1. Só o recorde em tudo dá 100.
 */
export function exactMonthScore(result: MonthResult): number {
  const overall = cardScore({ ...result, recentCars: [] }, getSettingsFor(result.month)).overall;
  if (overall >= RECORD_SCORE) return RECORD_SCORE;
  return Math.min(99.9, Math.round(overall * 10) / 10);
}

function valueOf(result: MonthResult | undefined, race: Race): number {
  if (!result) return 0;
  if (race === "score") return exactMonthScore(result);
  return race === "cars" ? result.cars : result.accessories;
}

/** Desempate (nota igual até a casa decimal): na nota e na de acessórios, quem vendeu mais carros; na de carros, mais acessórios. */
function rank(results: Map<string, MonthResult>, race: Race): Seller[] {
  const other: Race = race === "cars" ? "accessories" : "cars";
  return [...getSellers()].sort((a, b) => {
    const diff =
      valueOf(results.get(b.id), race) - valueOf(results.get(a.id), race);
    if (diff !== 0) return diff;
    return valueOf(results.get(b.id), other) - valueOf(results.get(a.id), other);
  });
}

/** Nota 100 = volta completa (20 casas): cada casa vale 5 de nota. */
export const SCORE_PER_SQUARE = 5;

export function squaresFor(value: number, race: Race): number {
  if (race === "score") return Math.floor(value / SCORE_PER_SQUARE);
  return race === "cars" ? value : Math.floor(value / ACCESSORIES_PER_SQUARE);
}

export function getStandings(
  month: string,
  race: Race,
  options: { withGains?: boolean } = {},
): StandingRow[] {
  const results = getResults(month);
  const ranked = rank(results, race);
  const leaderValue = valueOf(results.get(ranked[0]?.id ?? ""), race);

  const previousPositions = new Map<string, number>();
  if (options.withGains) {
    rank(getYesterdayResults(), race).forEach((seller, index) =>
      previousPositions.set(seller.id, index + 1),
    );
  }

  return ranked.map((seller, index) => {
    const value = valueOf(results.get(seller.id), race);
    const position = index + 1;
    const previous = previousPositions.get(seller.id) ?? position;
    return {
      seller,
      position,
      value,
      gapToLeader: Math.round((leaderValue - value) * 10) / 10,
      gained: Math.max(0, previous - position),
      squares: squaresFor(value, race),
    };
  });
}
