"use client";

import { useSyncExternalStore } from "react";

/**
 * Guarda um texto no aparelho (localStorage). É só para o protótipo: no app
 * de verdade, regras e fotos ficam no banco e valem para todo mundo.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

export function writeLocalValue(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (error) {
    console.error("Não deu para salvar no aparelho", error);
    return false;
  }
  notify();
  return true;
}

/** O valor salvo, ou `null`. No servidor e no primeiro desenho, sempre `null`. */
export function useLocalValue(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
}
