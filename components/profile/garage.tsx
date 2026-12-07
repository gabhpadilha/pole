"use client";

import Link from "next/link";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useGarage } from "@/hooks/use-garage";
import { writeLocalValue } from "@/hooks/use-local-value";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { CARS, getTier } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";
import { carKey } from "@/lib/storage-keys";

type GarageProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings };

/** A garagem do vendedor: o carro de largada e os que ele conquistou nos objetivos. */
export function Garage({ seller, history, defaults }: GarageProps) {
  const { statuses, owned, selected } = useGarage(seller.id, history, defaults);
  const livery = useDriverLivery(seller.id, seller.livery);
  const paint = liveryFill(livery);
  const deliveredIn = new Map(statuses.map((status) => [status.car.id, status.deliveredMonth]));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-muted tabular-nums">
          {owned.length - 1} de {CARS.length} carros conquistados
        </span>
        <Link href={`/objetivos?vendedor=${seller.id}`} className="text-sm font-semibold underline underline-offset-4">
          Ver objetivos
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {owned.map((car) => {
          const isSelected = selected.id === car.id;
          const month = deliveredIn.get(car.id);
          return (
            <li key={car.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => writeLocalValue(carKey(seller.id), car.id)}
                className={`chamfer-sm flex w-full flex-col gap-1 p-2.5 text-left ${
                  isSelected ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
                }`}
              >
                <span className="self-start">
                  <TierBadge tier={getTier(car.tier)} size="sm" />
                </span>
                <CarArt car={car} paint={paint} className="w-full" />
                <span className="text-sm leading-tight font-semibold">{car.name}</span>
                <span className="text-xs text-muted">
                  {isSelected ? "Na pista" : month ? `Conquistado em ${monthName(month).toLowerCase()}` : "Carro de largada"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">Toque num carro para correr com ele. Arte provisória: os carros finais chegam na próxima versão.</p>
    </div>
  );
}
