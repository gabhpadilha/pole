"use client";

import type { ReactNode } from "react";
import { MiniCard } from "@/components/mini-card";
import { TierBadge } from "@/components/tier-badge";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore } from "@/lib/score";

type SummaryStat = { label: string; value: string; detail: string };

type CardSummaryProps = {
  seller: Seller;
  /** "Minha carta" na Início; "Carta" no perfil de outro vendedor. */
  kicker: string;
  /** Números de todos os GPs fechados: a nota geral é a média das notas do mês. */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** Os três blocos de baixo. */
  stats: SummaryStat[];
  /** Botões no pé, como Garagem e Objetivos. */
  actions?: ReactNode;
};

/**
 * Resumo da carta, no molde do Cancha Club: carta e nota lado a lado, três
 * blocos de números e, se vierem, botões no pé. Usado na Início e no perfil.
 */
export function CardSummary({ seller, kicker, numbers, defaults, stats, actions }: CardSummaryProps) {
  const { settings } = useScoreSettings(defaults);
  const score = displayScore(averageScore(numbers, settings).overall);
  const tier = tierForScore(score);

  return (
    <section aria-labelledby="my-card-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <div className="grid grid-cols-2 items-center gap-4">
        <MiniCard
          seller={seller}
          numbers={numbers}
          defaults={defaults}
          href="/eu"
        />

        <div className="flex min-w-0 flex-col items-center gap-3 text-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">{kicker}</p>
            <h2 id="my-card-title" className="race truncate text-3xl leading-tight">
              {seller.name.split(" ")[0]}
            </h2>
            <p className="text-sm text-muted">#{seller.raceNumber}</p>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Nota geral</p>
            <p className="race text-6xl leading-none tabular-nums">{score}</p>
            <TierBadge tier={tier} size="sm" />
            <p className="text-xs text-muted">média de {numbers.length} GPs</p>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-col rounded-md bg-surface-2 px-3 py-2">
            <dt className="truncate text-xs text-muted">{stat.label}</dt>
            {/* Número e complemento em linhas próprias, como no Cancha: nada é cortado. */}
            <dd className="flex min-w-0 flex-col">
              <span className="race truncate text-2xl leading-tight tabular-nums">{stat.value}</span>
              <span className="truncate text-xs text-muted">{stat.detail}</span>
            </dd>
          </div>
        ))}
      </dl>

      {actions}
    </section>
  );
}
