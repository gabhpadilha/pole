import "server-only";
import { redirect } from "next/navigation";
import { type Me, getMe as storeMe, loadStore } from "./store";
import type { Seller } from "./types";

/** O piloto que está usando o app (vendedor logado), ou undefined (gerente ou ninguém). Carrega a loja. */
export async function getMe(): Promise<Seller | undefined> {
  await loadStore();
  return storeMe()?.seller ?? undefined;
}

/** Quem está logado (gerente ou vendedor), ou null. Carrega a loja. */
export async function getViewer(): Promise<Me | null> {
  await loadStore();
  return storeMe();
}

/** Telas do gerente: no modo demonstração todo mundo vê (nada é salvo); com banco, só o gerente. */
export async function requireManager(): Promise<void> {
  const store = await loadStore();
  if (store.demo) return;
  if (storeMe()?.role !== "gerente") redirect("/");
}
