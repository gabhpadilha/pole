"use server";

import { refresh } from "next/cache";
import { isDemo } from "@/lib/supabase/env";
import { createClient, friendlyError } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; message: string };

const TYPES: Record<string, string> = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg" };
const MAX_BYTES = 2 * 1024 * 1024;

/** Sobe a foto da carta (data URL já reduzida no aparelho) ou tira a foto (`null`). */
export async function savePhoto(dataUrl: string | null): Promise<Result> {
  if (isDemo) return { ok: false, message: "No modo demonstração a foto não é salva." };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data: me } = await supabase
    .from("perfis")
    .select("id, loja_id, foto_path")
    .eq("user_id", auth?.claims.sub ?? "")
    .maybeSingle();
  if (!me) return { ok: false, message: "Entre de novo para trocar a foto." };

  let path: string | null = null;
  if (dataUrl) {
    const match = /^data:(image\/(?:webp|png|jpeg));base64,(.+)$/.exec(dataUrl);
    const ext = match ? TYPES[match[1]] : undefined;
    if (!match || !ext) return { ok: false, message: "Use uma foto em JPG, PNG ou WebP." };
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.byteLength > MAX_BYTES) return { ok: false, message: "A foto ficou grande demais. Tente outra." };
    path = `${me.loja_id}/${me.id}-${Date.now().toString(36)}.${ext}`;
    const upload = await supabase.storage.from("fotos").upload(path, bytes, { contentType: match[1], upsert: false });
    if (upload.error) {
      console.error(upload.error);
      return { ok: false, message: "Não deu para subir a foto. Confira a conexão e tente de novo." };
    }
  }

  const { error } = await supabase.rpc("definir_foto", { p_path: path });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar a foto.") };
  if (me.foto_path) await supabase.storage.from("fotos").remove([me.foto_path]);
  refresh();
  return { ok: true };
}
