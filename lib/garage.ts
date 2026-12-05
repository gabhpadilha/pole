/**
 * Garagem e objetivos. A nota da carta no GP dá o tier (Rua, Pista, Elite).
 * Cada lançamento traz carros por tier, cada um com um objetivo. No GP em que
 * o vendedor tem o tier do carro e já cumpriu o objetivo, o carro cai na
 * garagem dele sozinho, para sempre.
 */

import type { CardMonth } from "./card-data";
import { type ScoreSettings, cardScore, displayScore } from "./score";

export type TierId = "rua" | "pista" | "elite";

export type Tier = {
  id: TierId;
  name: string;
  /** Nota mínima da carta no GP. */
  minScore: number;
  /** 0, 1 ou 2: serve para comparar tiers. */
  level: number;
  color: string;
};

export const TIERS: Tier[] = [
  { id: "rua", name: "Rua", minScore: 0, level: 0, color: "#5bc8b8" },
  { id: "pista", name: "Pista", minScore: 70, level: 1, color: "#ff8a3d" },
  { id: "elite", name: "Elite", minScore: 80, level: 2, color: "#f5c542" },
];

export function tierForScore(score: number): Tier {
  return [...TIERS].reverse().find((tier) => score >= tier.minScore) ?? TIERS[0];
}

export function getTier(id: TierId): Tier {
  return TIERS.find((tier) => tier.id === id) ?? TIERS[0];
}

/** O que aconteceu com um vendedor num GP encerrado. */
export type MonthFacts = {
  month: string;
  cars: number;
  accessories: number;
  /** % dos carros com acessório. */
  penetration: number;
  /** Posição na corrida de carros. */
  position: number;
  /** Nota da carta no GP. */
  score: number;
  /** Quebrou um recorde da loja (carros ou acessórios) neste GP. */
  isStoreRecord: boolean;
};

export type Goals = { cars: number; accessories: number };

export type Objective = {
  text: string;
  /** Quantos GPs precisam cumprir a condição. */
  target: number;
  /** Os GPs precisam ser seguidos. */
  isStreak?: boolean;
  hits: (month: MonthFacts, goals: Goals) => boolean;
};

export type GarageCar = {
  id: string;
  name: string;
  tier: TierId;
  launchId: string;
  objective: Objective;
};

export type Launch = {
  id: string;
  name: string;
  description: string;
  /** GPs em que os objetivos deste lançamento contam. */
  months: string[];
};

/** Todo vendedor começa com ele: fora dos objetivos, para ninguém correr a pé. */
export const STARTER_CAR = { id: "largada", name: "Kart de largada", tier: "rua" as TierId };

export const LAUNCHES: Launch[] = [
  {
    id: "temporada-1",
    name: "Temporada 1",
    description: "Os primeiros 9 carros do Pole: 3 por tier.",
    months: ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"],
  },
];

export const CARS: GarageCar[] = [
  {
    id: "t1-rua-1",
    name: "Hatch de rua",
    tier: "rua",
    launchId: "temporada-1",
    objective: { text: "Vender 10 carros num GP", target: 1, hits: (month) => month.cars >= 10 },
  },
  {
    id: "t1-rua-2",
    name: "Picape envenenada",
    tier: "rua",
    launchId: "temporada-1",
    objective: {
      text: "Bater a meta de acessórios num GP",
      target: 1,
      hits: (month, goals) => month.accessories >= goals.accessories,
    },
  },
  {
    id: "t1-rua-3",
    name: "Sedã de arrancada",
    tier: "rua",
    launchId: "temporada-1",
    objective: { text: "50% dos carros com acessório num GP", target: 1, hits: (month) => month.penetration >= 50 },
  },
  {
    id: "t1-pista-1",
    name: "Turismo de pista",
    tier: "pista",
    launchId: "temporada-1",
    objective: {
      text: "Bater a meta de carros em 2 GPs seguidos",
      target: 2,
      isStreak: true,
      hits: (month, goals) => month.cars >= goals.cars,
    },
  },
  {
    id: "t1-pista-2",
    name: "Cupê de rali",
    tier: "pista",
    launchId: "temporada-1",
    objective: { text: "Terminar um GP no pódio", target: 1, hits: (month) => month.position > 0 && month.position <= 3 },
  },
  {
    id: "t1-pista-3",
    name: "Esportivo turbo",
    tier: "pista",
    launchId: "temporada-1",
    objective: { text: "70% dos carros com acessório num GP", target: 1, hits: (month) => month.penetration >= 70 },
  },
  {
    id: "t1-elite-1",
    name: "GT de corrida",
    tier: "elite",
    launchId: "temporada-1",
    objective: { text: "Nota 80 em 2 GPs", target: 2, hits: (month) => month.score >= 80 },
  },
  {
    id: "t1-elite-2",
    name: "Protótipo",
    tier: "elite",
    launchId: "temporada-1",
    objective: { text: "Vencer um GP", target: 1, hits: (month) => month.position === 1 },
  },
  {
    id: "t1-elite-3",
    name: "Hiper lenda",
    tier: "elite",
    launchId: "temporada-1",
    objective: { text: "Quebrar um recorde da loja", target: 1, hits: (month) => month.isStoreRecord },
  },
];

export type CarStatus = {
  car: GarageCar;
  /** Quanto do objetivo já foi feito (no máximo, o alvo). */
  progress: number;
  isDone: boolean;
  /** GP em que o carro caiu na garagem. */
  deliveredMonth?: string;
  /** Objetivo cumprido, mas o vendedor ainda não teve o tier do carro num GP. */
  isWaitingTier: boolean;
};

/** O que a garagem precisa saber de cada GP, com a nota pelas regras dadas. */
export function toMonthFacts(history: CardMonth[], settings: ScoreSettings): MonthFacts[] {
  return history.map(({ month, position, numbers, isStoreRecord }) => ({
    month,
    position,
    isStoreRecord,
    cars: numbers.cars,
    accessories: numbers.accessories,
    penetration: numbers.cars ? (numbers.carsWithAccessories / numbers.cars) * 100 : 0,
    score: displayScore(cardScore(numbers, settings).overall),
  }));
}

/** Passa pelos GPs em ordem e vê o que cada carro já tem: progresso, objetivo e entrega. */
export function evaluateGarage(history: MonthFacts[], goals: Goals): CarStatus[] {
  const chronological = [...history].sort((a, b) => a.month.localeCompare(b.month));
  return CARS.map((car) => {
    const launch = LAUNCHES.find((item) => item.id === car.launchId);
    const tierLevel = getTier(car.tier).level;
    let progress = 0;
    let streak = 0;
    let isDone = false;
    let deliveredMonth: string | undefined;

    for (const month of chronological) {
      if (launch && !launch.months.includes(month.month)) continue;
      const hit = car.objective.hits(month, goals);
      if (car.objective.isStreak) {
        streak = hit ? streak + 1 : 0;
        progress = Math.max(progress, streak);
      } else if (hit) {
        progress += 1;
      }
      if (progress >= car.objective.target) isDone = true;
      if (isDone && !deliveredMonth && tierForScore(month.score).level >= tierLevel) {
        deliveredMonth = month.month;
      }
    }

    return {
      car,
      progress: Math.min(progress, car.objective.target),
      isDone,
      deliveredMonth,
      isWaitingTier: isDone && !deliveredMonth,
    };
  });
}

/** Quantos carros dos objetivos já caíram na garagem (sem o de largada). */
export function deliveredCount(statuses: CarStatus[]): number {
  return statuses.filter((status) => status.deliveredMonth).length;
}

export type OwnedCar = { id: string; name: string; tier: TierId };

/** Os carros que o vendedor pode escolher: o de largada e os conquistados. */
export function ownedCars(statuses: CarStatus[]): OwnedCar[] {
  return [STARTER_CAR, ...statuses.filter((status) => status.deliveredMonth).map((status) => status.car)];
}

export function getCarById(id: string | null): OwnedCar | undefined {
  if (id === STARTER_CAR.id) return STARTER_CAR;
  return CARS.find((car) => car.id === id);
}
