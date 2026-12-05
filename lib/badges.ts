import { CURRENT_MONTH, getResults, months } from "./data";
import { getStandings } from "./standings";

/**
 * Insígnias: o que o vendedor ganha ao bater marcas. As do mês podem ser
 * ganhas de novo a cada GP; as de carreira, uma vez só.
 */

export type BadgeTier = "bronze" | "silver" | "gold";
export type BadgeIcon = "car" | "gear" | "target" | "trophy" | "podium" | "flame" | "crown";

export type BadgeDefinition = {
  id: string;
  name: string;
  description: string;
  tier: BadgeTier;
  icon: BadgeIcon;
  scope: "month" | "career";
  /** Alvo, para a barra de progresso. */
  target: number;
  unit: "cars" | "money" | "count";
};

/** Meta mensal da loja (fictícia até o gestor definir a real). */
export const MONTHLY_GOAL_CARS = 12;

export const BADGES: BadgeDefinition[] = [
  { id: "cars-10", name: "10 carros", description: "10 carros vendidos num mês", tier: "bronze", icon: "car", scope: "month", target: 10, unit: "cars" },
  { id: "cars-15", name: "15 carros", description: "15 carros vendidos num mês", tier: "silver", icon: "car", scope: "month", target: 15, unit: "cars" },
  { id: "cars-20", name: "Bandeirada", description: "20 carros num mês: a volta completa", tier: "gold", icon: "car", scope: "month", target: 20, unit: "cars" },
  { id: "acc-10", name: "R$ 10 mil", description: "R$ 10 mil em acessórios num mês", tier: "bronze", icon: "gear", scope: "month", target: 10000, unit: "money" },
  { id: "acc-15", name: "R$ 15 mil", description: "R$ 15 mil em acessórios num mês", tier: "silver", icon: "gear", scope: "month", target: 15000, unit: "money" },
  { id: "acc-20", name: "R$ 20 mil", description: "R$ 20 mil em acessórios num mês", tier: "gold", icon: "gear", scope: "month", target: 20000, unit: "money" },
  { id: "goal", name: "Meta batida", description: `${MONTHLY_GOAL_CARS} carros no mês, a meta da loja`, tier: "silver", icon: "target", scope: "month", target: MONTHLY_GOAL_CARS, unit: "cars" },
  { id: "win", name: "Vitória", description: "P1 em uma das corridas do GP", tier: "gold", icon: "trophy", scope: "month", target: 1, unit: "count" },
  { id: "podium", name: "Pódio", description: "Top 3 em uma das corridas do GP", tier: "bronze", icon: "podium", scope: "month", target: 1, unit: "count" },
  { id: "streak-3", name: "Sequência", description: "Pódio em 3 GPs seguidos", tier: "silver", icon: "flame", scope: "career", target: 3, unit: "count" },
  { id: "career-50", name: "50 na carreira", description: "50 carros vendidos desde o 1º GP", tier: "bronze", icon: "crown", scope: "career", target: 50, unit: "cars" },
  { id: "career-100", name: "100 na carreira", description: "100 carros vendidos desde o 1º GP", tier: "gold", icon: "crown", scope: "career", target: 100, unit: "cars" },
];

export type BadgeStatus = {
  badge: BadgeDefinition;
  /** Quantas vezes ganhou (as de carreira: 0 ou 1). */
  times: number;
  /** Meses em que ganhou, do mais novo ao mais antigo. */
  months: string[];
  /** Progresso até o alvo: no GP atual (mês) ou na carreira. */
  progress: number;
};

function monthlyValue(badge: BadgeDefinition, cars: number, accessories: number) {
  return badge.unit === "money" ? accessories : cars;
}

export function getBadges(sellerId: string): BadgeStatus[] {
  const closed = months.filter((month) => month !== CURRENT_MONTH);
  const results = months.map((month) => ({ month, result: getResults(month).get(sellerId) }));
  const best = (month: string) =>
    Math.min(
      ...(["cars", "accessories"] as const).map(
        (race) => getStandings(month, race).find((row) => row.seller.id === sellerId)?.position ?? 99,
      ),
    );

  let totalCars = 0;
  for (const { result } of results) totalCars += result?.cars ?? 0;
  const current = getResults(CURRENT_MONTH).get(sellerId);

  let streak = 0;
  let bestStreak = 0;
  for (const month of closed) {
    streak = best(month) <= 3 ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }

  return BADGES.map((badge) => {
    if (badge.scope === "career") {
      const value = badge.id === "streak-3" ? bestStreak : totalCars;
      return {
        badge,
        times: value >= badge.target ? 1 : 0,
        months: [],
        progress: Math.min(value, badge.target),
      };
    }

    // Marcas de venda valem na hora, inclusive no GP atual; vitória e pódio só no fim do GP.
    const isPlacement = badge.id === "win" || badge.id === "podium";
    const earned = (isPlacement ? closed : [...months])
      .filter((month) => {
        const result = getResults(month).get(sellerId);
        if (!result) return false;
        if (badge.id === "win") return best(month) === 1;
        if (badge.id === "podium") return best(month) <= 3;
        return monthlyValue(badge, result.cars, result.accessories) >= badge.target;
      })
      .reverse();

    const progress =
      badge.unit === "count"
        ? 0
        : Math.min(monthlyValue(badge, current?.cars ?? 0, current?.accessories ?? 0), badge.target);

    return { badge, times: earned.length, months: earned, progress };
  });
}
