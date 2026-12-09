"use client";

import { useActionState, useState } from "react";
import { KeyRound, LogOut } from "lucide-react";
import { type AuthState, changePassword, signOut } from "@/app/entrar/_actions/auth";

const INPUT = "h-11 w-full rounded-sm border border-line bg-surface-2 px-3 text-base";

/** Conta: trocar a senha e sair. */
export function AccountActions({ username }: { username: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, action, isPending] = useActionState<AuthState, FormData>(changePassword, {});

  return (
    <section aria-label="Conta" className="flex flex-col gap-2">
      <p className="px-1 text-sm text-muted">
        Você entra como <b className="text-ink">{username}</b>
      </p>
      {isOpen ? (
        <form action={action} className="chamfer-sm flex flex-col gap-3 bg-surface-1 p-4">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Senha atual
            <input name="atual" type="password" required autoComplete="current-password" className={INPUT} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Senha nova
            <input name="nova" type="password" required minLength={8} autoComplete="new-password" className={INPUT} />
            <span className="text-xs font-normal text-muted">Pelo menos 8 caracteres.</span>
          </label>
          {state.error && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {state.error}
            </p>
          )}
          {state.ok && (
            <p role="status" className="text-sm font-semibold text-gain">
              Senha trocada.
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={isPending} className="h-11 flex-1 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-60">
              Salvar senha
            </button>
            <button type="button" onClick={() => setIsOpen(false)} className="h-11 rounded-sm px-4 font-semibold text-muted">
              Fechar
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-4 text-left font-semibold"
        >
          <KeyRound className="size-5 text-muted" strokeWidth={1.5} aria-hidden />
          Trocar a minha senha
        </button>
      )}
      <form action={signOut}>
        <button type="submit" className="chamfer-sm flex h-12 w-full items-center gap-3 bg-surface-1 px-4 text-left font-semibold">
          <LogOut className="size-5 text-muted" strokeWidth={1.5} aria-hidden />
          Sair
        </button>
      </form>
    </section>
  );
}
