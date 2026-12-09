import { formatMoney, formatScore, pluralize } from "./format";
import { STATS, type StatKey } from "./score";
import type { Trophy } from "./trophies";

/** Os tipos de troféu na ordem da estante: os da corrida e depois as 6 estatísticas. */
export type TrophyCategory = "win" | "podium" | "record" | StatKey;

/** title: o nome no filtro e no leitor de tela; label: o nome curto do resumo. */
export const TROPHY_CATEGORIES: { key: TrophyCategory; title: string; label: string }[] = [
  { key: "win", title: "Vitória", label: "Vitória" },
  { key: "podium", title: "Pódio", label: "Pódio" },
  { key: "record", title: "Recorde da loja", label: "Recorde" },
  ...STATS.map(({ key, short }) => ({ key, title: `Melhor em ${short}`, label: short })),
];

/** O troféu mais recente: o do último GP, na ordem da estante. */
export function latestTrophy(trophies: Trophy[]): Trophy | undefined {
  const order = new Map(TROPHY_CATEGORIES.map((category, index) => [category.key, index]));
  return trophies.toSorted(
    (a, b) => b.month.localeCompare(a.month) || (order.get(trophyCategory(a)) ?? 0) - (order.get(trophyCategory(b)) ?? 0),
  )[0];
}

export function trophyCategory(trophy: Trophy): TrophyCategory {
  if (trophy.kind === "stat" && trophy.stat) return trophy.stat;
  if (trophy.kind === "store-record") return "record";
  return trophy.kind === "win" ? "win" : "podium";
}

/** Uma chave estável por troféu (um piloto tem no máximo um de cada por GP). */
export function trophyId(trophy: Trophy): string {
  return `${trophy.month}-${trophy.kind}-${trophy.race}-${trophy.stat ?? ""}`;
}

export function trophyName(trophy: Trophy): string {
  if (trophy.kind === "win") return "Vencedor do GP";
  if (trophy.kind === "podium") return `${trophy.position}º lugar no GP`;
  if (trophy.kind === "store-record") return trophy.race === "cars" ? "Recorde de carros" : "Recorde de acessórios";
  return `Melhor em ${STATS.find((stat) => stat.key === trophy.stat)?.short ?? ""}`;
}

/** O que valeu o troféu: a nota, os carros, o valor da estatística. */
export function trophyResult(trophy: Trophy): { label: string; value: string } {
  if (trophy.kind === "win" || trophy.kind === "podium") return { label: "Nota do mês", value: formatScore(trophy.value) };
  if (trophy.kind === "store-record") {
    return trophy.race === "cars"
      ? { label: "Carros no mês", value: String(trophy.value) }
      : { label: "Acessórios no mês", value: formatMoney(trophy.value) };
  }
  const stat = STATS.find((item) => item.key === trophy.stat);
  const label = stat?.name ?? "";
  switch (trophy.stat) {
    case "volume":
      return { label, value: String(Math.round(trophy.value)) };
    case "accessories":
    case "ticket":
      return { label, value: formatMoney(trophy.value) };
    case "constancy":
      return { label, value: pluralize(Math.round(trophy.value), "mês", "meses") };
    default:
      return { label, value: `${Math.round(trophy.value)}%` };
  }
}
