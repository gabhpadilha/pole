"use client";

import { useRef } from "react";
import { ChevronRight, Coins } from "lucide-react";
import { PACK_NAMES, PACK_PRICES, type SalesFichasRule } from "@/lib/economy";
import { RARITY_ORDER } from "@/lib/skins";
import { MANAGER_FICHAS } from "@/lib/team-fichas";

/** As fichas das vendas seguem a regra que o gerente salvou em Regras. */
const earnFor = (sales: SalesFichasRule): { label: string; value: string }[] => [
  { label: "Carro vendido", value: `+${sales.car}` },
  { label: "Com acessório", value: `+${sales.withAccessory}` },
  { label: "Financiado na loja", value: `+${sales.financed}` },
  { label: "Missão cumprida", value: "o gerente define" },
];

/** O chefe de equipe não vende: ganha pela equipe (lib/team-fichas.ts). */
const CHIEF_EARN: { label: string; value: string }[] = [
  { label: "Carro que a loja vende", value: `+${MANAGER_FICHAS.perCar}` },
  { label: "Vendedor que bateu a meta no GP", value: `+${MANAGER_FICHAS.perSellerOnGoal}` },
  { label: "A loja cobriu a meta de todos", value: `+${MANAGER_FICHAS.teamGoal}` },
  { label: "Recorde da loja quebrado no GP", value: `+${MANAGER_FICHAS.storeRecord}` },
];

/**
 * "Como ganhar fichas": uma linha que abre a tabela num painel de baixo (copiado do `coin-rules.tsx` do Cancha Club).
 * Fica fechada para não tomar a tela.
 */
export function FichasRules({ isChief = false, sales }: { isChief?: boolean; sales: SalesFichasRule }) {
  const earn = isChief ? CHIEF_EARN : earnFor(sales);
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="chamfer-sm flex min-h-13 items-center gap-3 border border-line bg-surface-1 px-4 text-left"
      >
        <Coins aria-hidden className="size-5 shrink-0 text-kerb-red" />
        <span className="min-w-0 flex-1 truncate text-base">Como ganhar fichas</span>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="rules-title"
        onClick={(event) => event.target === dialogRef.current && dialogRef.current?.close()}
        className="m-0 mt-auto mb-0 w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-night/80 backdrop:backdrop-blur-sm"
      >
        <div className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-2xl bg-surface-1 px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex flex-col items-center gap-1 text-center">
            <Coins aria-hidden className="size-7 text-kerb-red" />
            <h2 id="rules-title" className="race text-2xl uppercase">
              Como ganhar fichas
            </h2>
            <p className="text-sm text-muted">
              {isChief
                ? "Chefe de equipe: as fichas vêm do desempenho da equipe e entram quando o GP é encerrado. Fichas não vencem."
                : "As fichas das vendas entram quando o gerente encerra o GP, com tudo conferido. As das missões entram na hora. Fichas não vencem."}
            </p>
          </div>
          <ul className="flex flex-col divide-y divide-line">
            {earn.map((rule) => (
              <li key={rule.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{rule.label}</span>
                <span className="race text-base text-gain tabular-nums">{rule.value}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">Preço dos pacotes</h3>
            <ul className="flex flex-col divide-y divide-line">
              {RARITY_ORDER.map((rarity) => (
                <li key={rarity} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>Pacote {PACK_NAMES[rarity]}</span>
                  <span className="race text-base tabular-nums">{PACK_PRICES[rarity]}</span>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" autoFocus onClick={() => dialogRef.current?.close()} className="h-12 rounded-xl bg-surface-2 text-base font-semibold">
            Fechar
          </button>
        </div>
      </dialog>
    </>
  );
}
