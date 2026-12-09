"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { type AuthState, signIn } from "../_actions/auth";

const INPUT = "h-12 w-full rounded-sm border border-line bg-surface-2 px-3 text-base";

export function SignInForm() {
  const [state, action, isPending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Usuário
        <input
          name="usuario"
          required
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={INPUT}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Senha
        <input name="senha" type="password" required autoComplete="current-password" className={INPUT} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 -skew-x-10 items-center justify-center rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-60"
      >
        <span className="flex skew-x-10 items-center gap-2">
          {isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Entrar
        </span>
      </button>
    </form>
  );
}
