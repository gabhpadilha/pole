"use server";

import { cookies } from "next/headers";
import { DEMO_MANAGER, getSeller } from "@/lib/data";
import { isDemo } from "@/lib/supabase/env";
import { ME_COOKIE } from "@/lib/me";

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Modo demonstração: guarda quem é você neste aparelho. Com banco, isso vem do login. */
export async function chooseDriver(sellerId: string): Promise<{ success: boolean }> {
  if (!isDemo || !(getSeller(sellerId) || sellerId === DEMO_MANAGER.id)) return { success: false };
  const store = await cookies();
  store.set(ME_COOKIE, sellerId, { path: "/", maxAge: ONE_YEAR, sameSite: "lax", httpOnly: true });
  return { success: true };
}

export async function forgetDriver(): Promise<void> {
  const store = await cookies();
  store.delete(ME_COOKIE);
}
