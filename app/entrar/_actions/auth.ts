"use server";

import { redirect } from "next/navigation";
import { loginEmail, USERNAME_PATTERN, isDemo } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; ok?: boolean };

/** Entrar com o usuário e a senha que o gerente criou. */
export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (isDemo) redirect("/");
  const username = String(form.get("usuario") ?? "").trim().toLowerCase();
  const password = String(form.get("senha") ?? "");
  if (!USERNAME_PATTERN.test(username) || password.length === 0) {
    return { error: "Confira o usuário e a senha." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: loginEmail(username), password });
  if (error) {
    if (error.code === "user_banned") return { error: "Esse acesso foi desligado. Fale com o gerente da loja." };
    if (error.code === "invalid_credentials") return { error: "Usuário ou senha errados. Se esqueceu a senha, peça uma nova ao gerente." };
    console.error(error);
    return { error: "Não deu para entrar agora. Confira a conexão e tente de novo." };
  }
  redirect("/");
}

export async function signOut(): Promise<void> {
  if (!isDemo) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/entrar");
}

/** Trocar a própria senha: confere a atual antes. */
export async function changePassword(_: AuthState, form: FormData): Promise<AuthState> {
  if (isDemo) return { error: "No modo demonstração nada é salvo." };
  const current = String(form.get("atual") ?? "");
  const next = String(form.get("nova") ?? "");
  if (next.length < 8) return { error: "A senha nova precisa de pelo menos 8 caracteres." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const email = typeof auth?.claims.email === "string" ? auth.claims.email : "";
  if (!email) redirect("/entrar");
  const check = await supabase.auth.signInWithPassword({ email, password: current });
  if (check.error) return { error: "A senha atual não confere." };
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    console.error(error);
    return { error: "Não deu para trocar a senha. Tente outra." };
  }
  return { ok: true };
}
