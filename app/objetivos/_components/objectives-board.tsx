"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Check, Clock, Lock } from "lucide-react";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useGarage } from "@/hooks/use-garage";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { type CarStatus, LAUNCHES, TIERS, tierForScore } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";

type ObjectivesBoardProps = {
  sellers: Seller[];
  histories: Record<string, CardMonth[]>;
  defaults: ScoreSettings;
};

/** Os objetivos do lançamento, vistos por um vendedor. Sem login no protótipo: escolhe-se quem. */
export function ObjectivesBoard({ sellers, histories, defaults }: ObjectivesBoardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const seller = sellers.find((item) => item.id === searchParams.get("vendedor")) ?? sellers[0];

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Ver como
        <select
          value={seller.id}
          onChange={(event) => router.replace(`/objetivos?vendedor=${event.target.value}`, { scroll: false })}
          className="h-11 rounded-sm border border-line bg-surface-2 px-3 text-base"
        >
          {sellers.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <SellerObjectives key={seller.id} seller={seller} history={histories[seller.id] ?? []} defaults={defaults} />
    </div>
  );
}

function SellerObjectives({ seller, history, defaults }: { seller: Seller; history: CardMonth[]; defaults: ScoreSettings }) {
  const { statuses, facts } = useGarage(seller.id, history, defaults);
  const livery = useDriverLivery(seller.id, seller.livery);
  const paint = liveryFill(livery);
  const best = Math.max(0, ...facts.map((fact) => fact.score));
  const bestTier = tierForScore(best);

  return (
    <div className="flex flex-col gap-5">
      {LAUNCHES.map((launch) => (
        <section key={launch.id} className="flex flex-col gap-4">
          <div className="chamfer relative overflow-hidden bg-surface-1 p-4">
            <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
            <p className="text-xs font-bold tracking-wider text-muted uppercase">Lançamento</p>
            <h2 className="race text-2xl leading-tight">{launch.name}</h2>
            <p className="text-sm text-muted">{launch.description}</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              Maior tier de {seller.name.split(" ")[0]}: <TierBadge tier={bestTier} score={best} size="sm" />
            </p>
          </div>

          {TIERS.map((tier) => (
            <div key={tier.id} className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2">
                <TierBadge tier={tier} />
                <span className="text-sm text-muted">{tier.minScore > 0 ? `nota ${tier.minScore} num GP` : "todo mundo"}</span>
              </h3>
              <ul className="grid grid-cols-1 gap-2 lg:grid-cols-3 lg:gap-3">
                {statuses
                  .filter((status) => status.car.launchId === launch.id && status.car.tier === tier.id)
                  .map((status) => (
                    <ObjectiveRow key={status.car.id} status={status} paint={paint} />
                  ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function ObjectiveRow({ status, paint }: { status: CarStatus; paint: string }) {
  const { car, progress, deliveredMonth, isWaitingTier } = status;
  const percent = (progress / car.objective.target) * 100;
  const state = deliveredMonth
    ? { icon: Check, text: `Na garagem desde ${monthName(deliveredMonth).toLowerCase()}`, tone: "text-gain" }
    : isWaitingTier
      ? { icon: Clock, text: "Objetivo cumprido: o carro chega no GP em que você tiver o tier", tone: "text-gold" }
      : { icon: Lock, text: `${progress} de ${car.objective.target}`, tone: "text-muted" };
  const Icon = state.icon;

  return (
    <li className={`chamfer-sm flex items-center gap-3 p-3 ${deliveredMonth ? "bg-surface-2" : "bg-surface-1"}`}>
      <CarArt car={car} paint={paint} locked={!deliveredMonth} className="w-24 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm leading-tight font-semibold">{car.name}</span>
        <span className="text-sm leading-tight">{car.objective.text}</span>
        {!deliveredMonth && !isWaitingTier && (
          <span className="flex h-1.5 gap-px overflow-hidden" aria-hidden>
            <span className="bg-ink" style={{ width: `${percent}%` }} />
            <span className="flex-1 bg-line" />
          </span>
        )}
        <span className={`flex items-center gap-1 text-xs font-medium ${state.tone}`}>
          <Icon className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
          {state.text}
        </span>
      </span>
    </li>
  );
}
