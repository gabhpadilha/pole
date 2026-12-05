"use client";

import type { CardMonth } from "@/lib/card-data";
import { type MonthFacts, STARTER_CAR, evaluateGarage, getCarById, ownedCars } from "@/lib/garage";
import { type ScoreSettings, cardScore, displayScore } from "@/lib/score";
import { carKey } from "@/lib/storage-keys";
import { useLocalValue } from "./use-local-value";
import { useScoreSettings } from "./use-score-settings";

/** Objetivos, carros conquistados e o carro escolhido de um vendedor, com as regras salvas. */
export function useGarage(sellerId: string, history: CardMonth[], defaults: ScoreSettings) {
  const { settings } = useScoreSettings(defaults);
  const saved = useLocalValue(carKey(sellerId));

  const facts: MonthFacts[] = history.map(({ month, position, numbers, isStoreRecord }) => ({
    month,
    position,
    isStoreRecord,
    cars: numbers.cars,
    accessories: numbers.accessories,
    penetration: numbers.cars ? (numbers.carsWithAccessories / numbers.cars) * 100 : 0,
    score: displayScore(cardScore(numbers, settings).overall),
  }));
  const statuses = evaluateGarage(facts, {
    cars: settings.volume.goal,
    accessories: settings.accessories.goal,
  });
  const owned = ownedCars(statuses);
  // Sem escolha salva, corre com o último carro conquistado.
  const latest = [...statuses]
    .filter((status) => status.deliveredMonth)
    .sort((a, b) => (a.deliveredMonth ?? "").localeCompare(b.deliveredMonth ?? ""))
    .at(-1)?.car;
  const selected = owned.find((car) => car.id === saved) ?? getCarById(latest?.id ?? null) ?? STARTER_CAR;

  return { statuses, owned, selected, facts };
}
