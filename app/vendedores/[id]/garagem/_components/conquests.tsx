"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useGarage } from "@/hooks/use-garage";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { gpName, monthName } from "@/lib/format";
import { CARS, TIERS, getTier } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";

type ConquestsProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings; badgeCount: number };

/**
 * Conquistas: o placar (carros, insígnias, cartas), a última conquista em
 * destaque e os carros por tier, os que faltam com cadeado.
 */
export function Conquests({ seller, history, defaults, badgeCount }: ConquestsProps) {
  const { statuses } = useGarage(seller.id, history, defaults);
  const paint = liveryFill(seller.livery);
  const delivered = statuses.filter((status) => status.deliveredMonth);
  const latest = [...delivered].sort((a, b) => (b.deliveredMonth ?? "").localeCompare(a.deliveredMonth ?? ""))[0];

  const counters = [
    { label: "Carros", value: `${delivered.length}/${CARS.length}` },
    { label: "Insígnias", value: String(badgeCount) },
    { label: "Cartas", value: String(history.length) },
  ];

  return (
    <>
      <dl className="grid grid-cols-3 gap-2">
        {counters.map((item) => (
          <div key={item.label} className="chamfer-sm flex flex-col items-center gap-0.5 bg-surface-1 px-2 py-3">
            <dd className="race text-2xl leading-none tabular-nums">{item.value}</dd>
            <dt className="text-xs text-muted">{item.label}</dt>
          </div>
        ))}
      </dl>

      {latest ? (
        <section aria-labelledby="latest-title" className="chamfer relative flex flex-col gap-2 overflow-hidden bg-surface-1 p-4">
          <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">Última conquista</p>
          <div className="flex items-center justify-between gap-2">
            <h2 id="latest-title" className="race text-2xl leading-tight">
              {latest.car.name}
            </h2>
            <TierBadge tier={getTier(latest.car.tier)} />
          </div>
          <CarArt car={latest.car} paint={paint} className="w-full" />
          <p className="text-sm text-muted">
            {latest.car.objective.text}. Caiu na garagem no {gpName(latest.deliveredMonth ?? "")}.
          </p>
        </section>
      ) : (
        <section className="chamfer flex flex-col gap-2 bg-surface-1 p-4">
          <h2 className="race text-xl">Nenhum carro conquistado ainda</h2>
          <p className="text-sm text-muted">Cada objetivo cumprido vale um carro, que fica na garagem para sempre.</p>
          <Link href={`/objetivos?vendedor=${seller.id}`} className="flex h-11 items-center text-sm font-semibold underline underline-offset-4">
            Ver os objetivos
          </Link>
        </section>
      )}

      {TIERS.map((tier) => (
        <section key={tier.id} aria-labelledby={`tier-${tier.id}`} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 id={`tier-${tier.id}`} className="flex items-center gap-2">
              <TierBadge tier={tier} />
              <span className="text-sm text-muted">{tier.minScore ? `nota ${tier.minScore} num GP` : "todo mundo"}</span>
            </h2>
            <span className="text-sm text-muted tabular-nums">
              {delivered.filter((status) => status.car.tier === tier.id).length} de{" "}
              {CARS.filter((car) => car.tier === tier.id).length}
            </span>
          </div>
          <ul className="grid grid-cols-3 gap-2">
            {statuses
              .filter((status) => status.car.tier === tier.id)
              .map((status) => (
                <li key={status.car.id} className="chamfer-sm flex flex-col gap-1 bg-surface-1 p-2">
                  <div className={`relative ${status.deliveredMonth ? "" : "opacity-30 grayscale"}`}>
                    <CarArt car={status.car} paint={paint} className="w-full" />
                  </div>
                  <span className="text-xs leading-tight font-semibold">{status.car.name}</span>
                  <span className="flex items-center gap-1 text-xs text-muted">
                    {status.deliveredMonth ? (
                      monthName(status.deliveredMonth).slice(0, 3)
                    ) : status.isWaitingTier ? (
                      "Esperando o tier"
                    ) : (
                      <>
                        <Lock className="size-3" strokeWidth={1.5} aria-hidden />
                        {status.progress}/{status.car.objective.target}
                      </>
                    )}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
