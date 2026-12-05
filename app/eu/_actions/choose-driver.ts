"use server";

import { cookies } from "next/headers";
import { getSeller } from "@/lib/data";
import { ME_COOKIE } from "@/lib/me";

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Guarda quem é você neste aparelho. No app de verdade, isso vem do login. */
export async function chooseDriver(sellerId: string): Promise<{ success: boolean }> {
  if (!getSeller(sellerId)) return { success: false };
  const store = await cookies();
  store.set(ME_COOKIE, sellerId, { path: "/", maxAge: ONE_YEAR, sameSite: "lax", httpOnly: true });
  return { success: true };
}

export async function forgetDriver(): Promise<void> {
  const store = await cookies();
  store.delete(ME_COOKIE);
}
