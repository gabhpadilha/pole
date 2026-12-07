import { cookies } from "next/headers";
import { getSeller } from "./data";
import { ME_COOKIE } from "./me";

/** Quem está usando o aparelho (cookie do "quem é você?"). No app de verdade, vem do login. */
export async function getMe() {
  const store = await cookies();
  return getSeller(store.get(ME_COOKIE)?.value ?? "");
}
