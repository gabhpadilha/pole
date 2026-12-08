"use client";

import { useEconomy } from "@/hooks/use-economy";
import { EVENT_CARS, eventCarFrame } from "@/lib/event-cars";

/** Quantos carros da temporada o piloto tem (a coleção fica no aparelho). */
export function CollectionCount({ sellerId, total }: { sellerId: string; total: number }) {
  const { state } = useEconomy(sellerId);
  const owned = EVENT_CARS.filter((car) => (state.collection[eventCarFrame(car).id] ?? 0) > 0).length;
  return (
    <>
      {owned}/{total}
    </>
  );
}
