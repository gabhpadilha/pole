/**
 * Endereço e chave pública do Supabase. Sem as duas, o app roda em modo
 * demonstração, com os dados de exemplo de `lib/data.ts` e nada salvo.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isDemo = !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY;

/** O usuário vira um e-mail interno, que nunca recebe nada (o login é só usuário e senha). */
export function loginEmail(username: string): string {
  return `${username.trim().toLowerCase()}@usuarios.pole.app`;
}

/** 2 a 30 letras minúsculas, números, ponto, hífen ou sublinhado, começando por letra ou número. */
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,29}$/;
