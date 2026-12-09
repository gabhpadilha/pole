import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/**
 * Cliente do Supabase no servidor, com a sessão do usuário (cookie). Tudo passa
 * pelas regras de acesso do banco (RLS): o app nunca usa uma chave secreta.
 */
export async function createClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) store.set(name, value, options);
        } catch {
          // Em Server Component não dá para gravar cookie: o proxy renova a sessão.
        }
      },
    },
  });
}

/** Mensagem do banco para o usuário: as nossas funções já falam português (código P0001). */
export function friendlyError(error: { code?: string; message?: string } | null, fallback: string): string {
  if (error?.code === "P0001" && error.message) return error.message;
  if (error) console.error(error);
  return fallback;
}
