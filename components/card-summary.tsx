import type { ReactNode } from "react";
import { MiniCard } from "@/components/mini-card";
import type { Seller } from "@/lib/data";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";

type SummaryStat = { label: string; value: string; detail: string };

type CardSummaryProps = {
  seller: Seller;
  /** "Minha carta" na Início; "Carta" no perfil de outro vendedor. */
  kicker: string;
  /** Números de todos os GPs fechados: a nota geral é a média das notas do mês. */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** Os três números ao lado da carta. */
  stats: SummaryStat[];
  /** Botões no pé, como Garagem e Objetivos. */
  actions?: ReactNode;
};

/**
 * Resumo da carta: a carta e, ao lado, três números que ela não mostra; se
 * vierem, botões no pé. Usado na Início e no perfil.
 */
export function CardSummary({ seller, kicker, numbers, defaults, stats, actions }: CardSummaryProps) {
  return (
    <section aria-labelledby="my-card-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <div className="grid grid-cols-2 items-center gap-4">
        <MiniCard
          seller={seller}
          numbers={numbers}
          defaults={defaults}
          href="/eu"
        />

        {/* Ao lado da carta, só o que ela não mostra: nome, nota e tier já estão nela. */}
        <div className="flex min-w-0 flex-col gap-2">
          <h2 id="my-card-title" className="sr-only">
            {kicker}: {seller.name}
          </h2>
          <dl className="flex flex-col gap-2">
            {stats.map((stat) => (
              <div key={stat.label} className="flex min-w-0 flex-col rounded-md bg-surface-2 px-3 py-2">
                <dt className="truncate text-xs text-muted">{stat.label}</dt>
                <dd className="flex min-w-0 items-baseline gap-1.5">
                  <span className="race text-2xl leading-tight tabular-nums">{stat.value}</span>
                  <span className="truncate text-xs text-muted">{stat.detail}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {actions}
    </section>
  );
}
