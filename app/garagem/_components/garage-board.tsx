"use client";

import type { ReactNode } from "react";
import { Check, Clock } from "lucide-react";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useGarage } from "@/hooks/use-garage";
import { writeLocalValue } from "@/hooks/use-local-value";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { CARS, type CarStatus, LAUNCHES, STARTER_CAR, TIERS, getTier } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";
import { carKey } from "@/lib/storage-keys";

type GarageBoardProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings; frames?: ReactNode };

/**
 * A garagem e os objetivos numa tela só: o carro na pista em cima e, por
 * tier, os carros que você tem (toque para correr com ele) e os que faltam,
 * com o objetivo e o progresso.
 */
export function GarageBoard({ seller, history, defaults, frames }: GarageBoardProps) {
  const { statuses, owned, selected } = useGarage(seller.id, history, defaults);
  const paint = liveryFill(useDriverLivery(seller.id, seller.livery));
  const launch = LAUNCHES[0];
  const choose = (carId: string) => writeLocalValue(carKey(seller.id), carId);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="race text-3xl leading-tight">Garagem</h1>
        <span className="text-sm text-muted tabular-nums">
          {owned.length - 1} de {CARS.length} carros
        </span>
      </header>

      <section aria-labelledby="on-track-title" className="chamfer relative flex flex-col gap-2 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <div className="flex items-center justify-between gap-2 pt-1">
          <h2 id="on-track-title" className="flex flex-col">
            <span className="text-sm font-medium text-muted">Na pista</span>
            <span className="race text-2xl leading-tight">{selected.name}</span>
          </h2>
          <TierBadge tier={getTier(selected.tier)} />
        </div>
        <CarArt car={selected} paint={paint} className="mx-auto w-full max-w-sm" />
      </section>

      {launch && (
        <p className="-mb-2 text-sm text-muted">
          {launch.name}: {launch.description.charAt(0).toLowerCase() + launch.description.slice(1)}
        </p>
      )}

      {TIERS.map((tier) => {
        const tierCars = statuses.filter((status) => status.car.tier === tier.id);
        return (
          <section key={tier.id} aria-label={`Tier ${tier.name}`} className="flex flex-col gap-2">
            <h2 className="flex items-center gap-2">
              <TierBadge tier={tier} />
              <span className="text-sm text-muted">{tier.minScore > 0 ? `abre com nota ${tier.minScore} num GP` : "todo mundo começa aqui"}</span>
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {tier.id === STARTER_CAR.tier && (
                <OwnedCar
                  name={STARTER_CAR.name}
                  note="Carro de largada"
                  art={<CarArt car={STARTER_CAR} paint={paint} className="w-full" />}
                  isSelected={selected.id === STARTER_CAR.id}
                  onChoose={() => choose(STARTER_CAR.id)}
                />
              )}
              {tierCars.map((status) =>
                status.deliveredMonth ? (
                  <OwnedCar
                    key={status.car.id}
                    name={status.car.name}
                    note={`Conquistado em ${monthName(status.deliveredMonth).toLowerCase()}`}
                    art={<CarArt car={status.car} paint={paint} className="w-full" />}
                    isSelected={selected.id === status.car.id}
                    onChoose={() => choose(status.car.id)}
                  />
                ) : (
                  <LockedCar key={status.car.id} status={status} paint={paint} />
                ),
              )}
            </ul>
          </section>
        );
      })}

      {frames}
    </div>
  );
}

type OwnedCarProps = { name: string; note: string; art: ReactNode; isSelected: boolean; onChoose: () => void };

function OwnedCar({ name, note, art, isSelected, onChoose }: OwnedCarProps) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onChoose}
        className={`chamfer-sm flex h-full w-full flex-col gap-1 p-2.5 text-left ${
          isSelected ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
        }`}
      >
        {art}
        <span className="text-sm leading-tight font-semibold">{name}</span>
        <span className={`flex items-center gap-1 text-xs ${isSelected ? "font-semibold text-kerb-red" : "text-muted"}`}>
          {isSelected && <Check className="size-3.5" strokeWidth={2.25} aria-hidden />}
          {isSelected ? "Na pista" : note}
        </span>
      </button>
    </li>
  );
}

function LockedCar({ status, paint }: { status: CarStatus; paint: string }) {
  const { car, progress, isWaitingTier } = status;
  const percent = (progress / car.objective.target) * 100;

  return (
    <li className="chamfer-sm flex h-full flex-col gap-1 bg-surface-1/60 p-2.5">
      <CarArt car={car} paint={paint} locked className="w-full" />
      <span className="text-sm leading-tight font-semibold text-muted">{car.name}</span>
      <span className="text-xs leading-snug">{car.objective.text}</span>
      {isWaitingTier ? (
        <span className="mt-auto flex items-center gap-1 pt-1 text-xs font-medium text-gold">
          <Clock className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
          Cumprido: chega quando você tiver o tier
        </span>
      ) : (
        <span className="mt-auto flex items-center gap-2 pt-1">
          <span className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
            <span className="bg-ink" style={{ width: `${percent}%` }} />
          </span>
          <span className="text-xs text-muted tabular-nums">
            {progress}/{car.objective.target}
          </span>
        </span>
      )}
    </li>
  );
}
