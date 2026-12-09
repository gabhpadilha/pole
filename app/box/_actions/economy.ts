"use server";

import { refresh } from "next/cache";
import { type RevealItem } from "@/lib/economy";
import { toReveal } from "@/lib/economy-server";
import { RARITY_ORDER, type Rarity } from "@/lib/skins";
import { isDemo } from "@/lib/supabase/env";
import { createClient, friendlyError } from "@/lib/supabase/server";

export type OpenResult = { ok: true; reveal: RevealItem } | { ok: false; message: string };

/** O que abrir: um pacote da loja (pago em fichas) ou um presente guardado. */
export type OpenRequest = { kind: "shop"; rarity: Rarity } | { kind: "gift"; id: string };

const DEMO_MESSAGE = "No modo demonstração os pacotes não abrem.";

/** Abre o pacote no banco: lá se confere o saldo e se sorteia o carro. */
export async function openPack(request: OpenRequest): Promise<OpenResult> {
  if (isDemo) return { ok: false, message: DEMO_MESSAGE };
  const supabase = await createClient();
  const call =
    request.kind === "shop"
      ? RARITY_ORDER.includes(request.rarity)
        ? supabase.rpc("abrir_pacote", { p_raridade: request.rarity })
        : null
      : supabase.rpc("abrir_presente", { p_presente: request.id });
  if (!call) return { ok: false, message: "Pacote inválido." };
  const { data, error } = await call;
  const row = (data as { carta_id: string; repetida: boolean; devolvido: number }[] | null)?.[0];
  if (error || !row) return { ok: false, message: friendlyError(error, "Não deu para abrir o pacote. Tente de novo.") };
  const reveal = toReveal(row);
  if (!reveal) return { ok: false, message: "O carro que saiu ainda não tem arte. Avise o gerente." };
  return { ok: true, reveal };
}

/** Depois da cena de abertura: atualiza saldo, coleção e pacotes na tela. */
export async function refreshBox(): Promise<void> {
  refresh();
}

/** Carro e carta ativos (null = o par padrão). */
export async function equipCar(frameId: string | null): Promise<{ ok: boolean; message?: string }> {
  if (isDemo) return { ok: false, message: "No modo demonstração nada é salvo." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("equipar", { p_carta: frameId });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para trocar o carro. Tente de novo.") };
  refresh();
  return { ok: true };
}
