import "server-only";
import { redirect } from "next/navigation";
import { type Me, getMe as storeMe, loadStore } from "./store";
import { getAllMonthsNumbers } from "./card-data";
import type { SellerNumbers } from "./score";
import { teamNumbers } from "./team";
import type { Seller } from "./types";

/** O piloto que está usando o app (vendedor, ou gerente que corre), ou undefined. Carrega a loja. */
export async function getMe(): Promise<Seller | undefined> {
  await loadStore();
  return storeMe()?.seller ?? undefined;
}

/**
 * O dono da carta, do Box e da Garagem: o piloto (com os números dele) ou o chefe de equipe
 * (com os números de toda a equipe). Carrega a loja.
 */
export async function getCardOwner(): Promise<{ seller: Seller; numbers: SellerNumbers[]; isChief: boolean } | undefined> {
  await loadStore();
  const me = storeMe();
  if (me?.seller) return { seller: me.seller, numbers: getAllMonthsNumbers(me.seller.id), isChief: false };
  if (me?.chief) return { seller: me.chief, numbers: teamNumbers(), isChief: true };
  return undefined;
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
