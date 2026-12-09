import { getSellerNumbers } from "./card-data";
import { getSettingsFor } from "./default-settings";
import { STATS, type StatKey, statValues } from "./score";
import { getClosedMonths, getCurrentMonth, getMonths, getResults } from "./store";
import type { Seller } from "./types";
import { type Race, type StandingRow, getStandings, monthScore } from "./standings";

/** win/podium: pela nota do mês; store-record: maior mês da loja; stat: o melhor do GP numa das 6 estatísticas. */
export type TrophyKind = "win" | "podium" | "store-record" | "stat";

export type Trophy = {
  kind: TrophyKind;
  race: Race;
  month: string;
  position: number;
  value: number;
  /** Só no troféu de estatística. */
  stat?: StatKey;
};

/**
 * Quem foi o melhor do GP em cada estatística (decisão do dono, 2026-12-09): empate dá o troféu
 * a todos os empatados; estatística zerada não dá troféu.
 */
function statLeaders(month: string): Map<StatKey, { ids: Set<string>; value: number }> {
  const settings = getSettingsFor(month);
  const sellers = [...getResults(month).keys()];
  const values = new Map(sellers.map((id) => [id, statValues(getSellerNumbers(id, month), settings)]));
  const leaders = new Map<StatKey, { ids: Set<string>; value: number }>();
  for (const { key } of STATS) {
    let best = 0;
    for (const stats of values.values()) best = Math.max(best, stats[key]);
    if (best <= 0) continue;
    const ids = new Set(sellers.filter((id) => values.get(id)?.[key] === best));
    leaders.set(key, { ids, value: best });
  }
  return leaders;
}

export type GpSummary = {
  month: string;
  podium: Record<Race, StandingRow[]>;
};

export function getGpHistory(): GpSummary[] {
  return getClosedMonths().map((month) => ({
    month,
    podium: {
      score: getStandings(month, "score").slice(0, 3),
      cars: getStandings(month, "cars").slice(0, 3),
      accessories: getStandings(month, "accessories").slice(0, 3),
    },
  }));
}

export type StoreRecord = { seller: Seller; month: string; value: number };

type VolumeRace = Exclude<Race, "score">;

/** O maior mês da loja em carros e em acessórios (só GPs encerrados; com before, só os de antes desse mês). */
export function getStoreRecords(before?: string): Record<VolumeRace, StoreRecord | undefined> {
  const best: Record<VolumeRace, StoreRecord | undefined> = { cars: undefined, accessories: undefined };
  for (const month of getClosedMonths()) {
    if (before && month >= before) continue;
    for (const race of ["cars", "accessories"] as const) {
      const leader = getStandings(month, race)[0];
      if (!leader) continue;
      const current = best[race];
      if (!current || leader.value > current.value) {
        best[race] = { seller: leader.seller, month, value: leader.value };
      }
    }
  }
  return best;
}

export type MonthLine = {
  month: string;
  /** Nota do mês (regras padrão). */
  score: number;
  cars: number;
  accessories: number;
  positions: Record<Race, number>;
  isCurrent: boolean;
};

export type Career = {
  totalCars: number;
  totalAccessories: number;
  wins: number;
  podiums: number;
  bestCars: { month: string; value: number } | undefined;
  bestAccessories: { month: string; value: number } | undefined;
  trophies: Trophy[];
  months: MonthLine[];
};

export function getCareer(sellerId: string): Career {
  const records = getStoreRecords();
  const closed = new Set(getClosedMonths());
  const trophies: Trophy[] = [];
  const lines: MonthLine[] = [];
  let totalCars = 0;
  let totalAccessories = 0;
  let bestCars: Career["bestCars"];
  let bestAccessories: Career["bestAccessories"];

  for (const month of [...getMonths()].reverse()) {
    const result = getResults(month).get(sellerId);
    if (!result) continue;
    const isCurrent = month === getCurrentMonth();
    const positions = { score: 0, cars: 0, accessories: 0 };

    for (const race of ["score", "cars", "accessories"] as const) {
      const row = getStandings(month, race).find((item) => item.seller.id === sellerId);
      if (!row) continue;
      positions[race] = row.position;
      if (isCurrent) continue;

      const record = race === "score" ? undefined : records[race];
      if (record && record.seller.id === sellerId && record.month === month) {
        trophies.push({ kind: "store-record", race, month, position: 1, value: row.value });
      }
      // Vitória e pódio só valem na corrida principal, a da nota do mês.
      if (race === "score" && row.position <= 3) {
        trophies.push({
          kind: row.position === 1 ? "win" : "podium",
          race,
          month,
          position: row.position,
          value: row.value,
        });
      }
    }

    if (!isCurrent && closed.has(month)) {
      for (const [stat, leader] of statLeaders(month)) {
        if (leader.ids.has(sellerId)) trophies.push({ kind: "stat", race: "score", stat, month, position: 1, value: leader.value });
      }
    }

    totalCars += result.cars;
    totalAccessories += result.accessories;
    if (!isCurrent) {
      if (!bestCars || result.cars > bestCars.value) bestCars = { month, value: result.cars };
      if (!bestAccessories || result.accessories > bestAccessories.value) {
        bestAccessories = { month, value: result.accessories };
      }
    }
    lines.push({ month, score: monthScore(result), cars: result.cars, accessories: result.accessories, positions, isCurrent });
  }

  // Recordes da loja primeiro; depois o resto, do GP mais novo ao mais antigo.
  trophies.sort((a, b) => Number(b.kind === "store-record") - Number(a.kind === "store-record"));

  return {
    totalCars,
    totalAccessories,
    wins: trophies.filter((trophy) => trophy.kind === "win").length,
    podiums: trophies.filter((trophy) => trophy.kind === "win" || trophy.kind === "podium").length,
    bestCars,
    bestAccessories,
    trophies,
    months: lines,
  };
}

