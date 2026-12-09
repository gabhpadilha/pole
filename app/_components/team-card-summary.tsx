import Link from "next/link";
import { ChartColumn, Package, Settings2 } from "lucide-react";
import { SEASON_CARS } from "@/lib/event-cars";
import { FramedCard } from "@/components/profile/framed-card";
import { SellerCard } from "@/components/seller-card";
import { TierBadge } from "@/components/tier-badge";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore } from "@/lib/score";
import type { Seller } from "@/lib/types";

type TeamCardSummaryProps = {
  manager: Seller;
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  sellers: number;
  fichas: number;
};

/** A carta do chefe de equipe: a nota é a da loja contra a meta da loja; atalhos para o Box e a Gestão. */
export function TeamCardSummary({ manager, numbers, defaults, sellers, fichas }: TeamCardSummaryProps) {
  const score = displayScore(averageScore(numbers, defaults).overall);
  const stats = [
    { label: "Pilotos", value: sellers },
    { label: "Fichas", value: fichas },
    { label: "Carros", value: `${manager.collectionCount}/${SEASON_CARS}` },
  ];

  return (
    <section aria-labelledby="team-card-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <div className="grid grid-cols-2 items-center gap-4">
        <Link href="/chefe" aria-label="Ver as estatísticas da equipe" className="mx-auto block w-full max-w-52">
          <FramedCard seller={manager} numbers={numbers} defaults={defaults}>
            <SellerCard seller={manager} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </Link>
        <div className="flex min-w-0 flex-col items-center gap-3 text-center">
          <div className="flex min-w-0 flex-col items-center gap-1">
            <p className="text-sm text-muted">Chefe de equipe</p>
            <h2 id="team-card-title" className="race w-full truncate text-2xl leading-tight">
              {manager.name.split(" ")[0]}
            </h2>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="race text-6xl leading-none tabular-nums">{score}</span>
            <span className="text-xs text-muted">nota da equipe</span>
            <TierBadge tier={tierForScore(score)} size="sm" />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-col rounded-lg bg-night/60 px-3 py-2">
            <dt className="truncate text-xs text-muted">{stat.label}</dt>
            <dd className="race text-2xl leading-tight tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-3 gap-2">
        <Link href="/chefe" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
          <ChartColumn className="size-4" strokeWidth={1.75} aria-hidden />
          Estatísticas
        </Link>
        <Link href="/box" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
          <Package className="size-4" strokeWidth={1.75} aria-hidden />
          Box
        </Link>
        <Link href="/gestao" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
          <Settings2 className="size-4" strokeWidth={1.75} aria-hidden />
          Gestão
        </Link>
      </div>
    </section>
  );
}
