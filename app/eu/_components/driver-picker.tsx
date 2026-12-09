"use client";

import { useTransition } from "react";
import { Flag } from "lucide-react";
import { DEMO_MANAGER } from "@/lib/data";
import type { Seller } from "@/lib/types";
import { chooseDriver, forgetDriver } from "../_actions/choose-driver";

/** "Quem é você?": aparece no primeiro acesso ao Eu. */
export function DriverPicker({ sellers }: { sellers: Seller[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Quem é você?</h1>
        <p className="text-base text-muted">
          Modo demonstração: escolha um piloto de exemplo para ver a carta e a garagem.
        </p>
      </header>
      <ul className="flex flex-col gap-1.5" aria-busy={isPending}>
        {sellers.map((seller) => (
          <li key={seller.id}>
            <button
              type="button"
              disabled={isPending}
              onClick={() => startTransition(async () => void (await chooseDriver(seller.id)))}
              className="chamfer-sm flex h-14 w-full items-center gap-3 bg-surface-1 px-3 text-left disabled:opacity-60"
            >
              <span className="race bg-ink text-on-bright flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm">
                <span className="skew-x-10">{seller.raceNumber}</span>
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">{seller.name}</span>
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(async () => void (await chooseDriver(DEMO_MANAGER.id)))}
            className="chamfer-sm flex h-14 w-full items-center gap-3 bg-surface-1 px-3 text-left disabled:opacity-60"
          >
            <span className="flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm bg-kerb-red text-on-red">
              <Flag className="size-4 skew-x-10" strokeWidth={2} aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold">{DEMO_MANAGER.name}</span>
              <span className="text-xs text-muted">Gerente · chefe de equipe</span>
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}

export function SwitchDriver() {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => forgetDriver())}
      className="h-11 text-sm font-semibold text-muted underline underline-offset-4 disabled:opacity-60"
    >
      Não é você? Trocar de piloto
    </button>
  );
}
