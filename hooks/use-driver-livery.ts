"use client";

import { DRIVER_COLORS } from "@/components/livery";
import { liveryKey } from "@/lib/storage-keys";
import { useLocalValue, writeLocalValue } from "./use-local-value";

/** Lê a cor do piloto salva pelo gestor no aparelho, ou devolve a cor padrão do cadastro. */
export function useDriverLivery(sellerId: string, fallback: number): number {
  const saved = useLocalValue(liveryKey(sellerId));
  const parsed = saved ? Number(saved) : NaN;
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= DRIVER_COLORS.length) {
    return parsed;
  }
  return fallback;
}

/** Salva a cor do piloto (1 a 20) no aparelho. */
export function setDriverLivery(sellerId: string, livery: number) {
  return writeLocalValue(liveryKey(sellerId), String(livery));
}
