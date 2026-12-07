"use client";

import { useTransition } from "react";
import { liveryStyle } from "@/components/livery";
import type { Seller } from "@/lib/data";
import { chooseDriver, forgetDriver } from "../_actions/choose-driver";

/** "Quem é você?": aparece no primeiro acesso ao Eu. */
export function DriverPicker({ sellers }: { sellers: Seller[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Quem é você?</h1>
        <p className="text-base text-muted">
          Escolha o seu nome para ver a sua carta e a sua garagem. No app de verdade, isso vem do login.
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
              <span style={liveryStyle(seller.livery)} className="race flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm">
                <span className="skew-x-10">{seller.raceNumber}</span>
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">{seller.name}</span>
            </button>
          </li>
        ))}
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
