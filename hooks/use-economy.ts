"use client";

import { type EconomyState, parseEconomy } from "@/lib/economy";
import { economyKey } from "@/lib/storage-keys";
import { useLocalValue, writeLocalValue } from "./use-local-value";

/** Fichas gastas, coleção e moldura na carta do vendedor, salvos no aparelho. */
export function useEconomy(sellerId: string) {
  const raw = useLocalValue(economyKey(sellerId));
  const state = parseEconomy(raw);
  const save = (next: EconomyState) => writeLocalValue(economyKey(sellerId), JSON.stringify(next));
  return { state, save };
}
