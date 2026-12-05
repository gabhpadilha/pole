import {
  ACCESSORIES_PER_SQUARE,
  type MonthResult,
  type Seller,
  getResults,
  getYesterdayResults,
  sellers,
} from "./data";

export type Race = "cars" | "accessories";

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

function valueOf(result: MonthResult | undefined, race: Race): number {
  if (!result) return 0;
  return race === "cars" ? result.cars : result.accessories;
}

/** Desempate: na corrida de carros, quem vendeu mais acessórios; na de acessórios, mais carros. */
function rank(results: Map<string, MonthResult>, race: Race): Seller[] {
  const other: Race = race === "cars" ? "accessories" : "cars";
  return [...sellers].sort((a, b) => {
    const diff =
      valueOf(results.get(b.id), race) - valueOf(results.get(a.id), race);
    if (diff !== 0) return diff;
    return valueOf(results.get(b.id), other) - valueOf(results.get(a.id), other);
  });
}

export function squaresFor(value: number, race: Race): number {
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
      gapToLeader: leaderValue - value,
      gained: Math.max(0, previous - position),
      squares: squaresFor(value, race),
    };
  });
}
