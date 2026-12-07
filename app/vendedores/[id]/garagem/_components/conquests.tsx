"use client";

import Link from "next/link";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useGarage } from "@/hooks/use-garage";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { CARS, getTier } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";

type ConquestsProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings };

/**
 * Os carros que o vendedor já tem. O que falta e o progresso de cada objetivo
 * ficam só em Objetivos, para não repetir a lista.
 */
export function Conquests({ seller, history, defaults }: ConquestsProps) {
  const { statuses } = useGarage(seller.id, history, defaults);
  const livery = useDriverLivery(seller.id, seller.livery);
  const paint = liveryFill(livery);
  const delivered = statuses
    .filter((status) => status.deliveredMonth)
    .sort((a, b) => (b.deliveredMonth ?? "").localeCompare(a.deliveredMonth ?? ""));
  const objectivesHref = `/objetivos?vendedor=${seller.id}`;

  return (
    <section aria-labelledby="cars-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="cars-title" className="race text-lg uppercase">
          Carros
        </h2>
        <span className="text-sm text-muted tabular-nums">
          {delivered.length} de {CARS.length}
        </span>
      </div>

      {delivered.length ? (
        <ul className="grid grid-cols-3 gap-2 lg:grid-cols-5 lg:gap-3">
          {delivered.map((status) => (
            <li key={status.car.id} className="chamfer-sm flex flex-col gap-1 bg-surface-1 p-2">
              <span className="self-start">
                <TierBadge tier={getTier(status.car.tier)} size="sm" />
              </span>
              <CarArt car={status.car} paint={paint} className="w-full" />
              <span className="text-xs leading-tight font-semibold">{status.car.name}</span>
              <span className="text-xs text-muted">{monthName(status.deliveredMonth ?? "").slice(0, 3)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Nenhum carro ainda. Cada objetivo cumprido vale um carro, que fica na garagem para sempre.</p>
      )}

      {delivered.length < CARS.length && (
        <Link href={objectivesHref} className="chamfer-sm flex h-11 items-center justify-center bg-surface-2 text-sm font-semibold">
          Ver o que falta em Objetivos
        </Link>
      )}
    </section>
  );
}
