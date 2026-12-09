import type { ReactNode } from "react";
import Link from "next/link";
import { Camera, ChartColumn, Trophy } from "lucide-react";
import { FramedCard } from "@/components/profile/framed-card";
import { SellerCard } from "@/components/seller-card";
import { TierBadge } from "@/components/tier-badge";
import { SEASON_CARS } from "@/lib/event-cars";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore } from "@/lib/score";
import type { Seller } from "@/lib/types";

type MyCardSummaryProps = {
  seller: Seller;
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  wins: number;
  podiums: number;
  /** Troféus da carreira (vitória, pódio e recorde da loja). */
  trophies: number;
  /** As missões da semana (`MissionList`), quando houver. */
  footer?: ReactNode;
};

/**
 * Minha carta no Início, como no Cancha Club (pedido do dono em 2026-12-10): a carta
 * do jeito que está (com o carro e a skin ativos), os números da carreira e os
 * atalhos para Estatísticas e Troféus. As missões da semana ficam no pé.
 */
export function MyCardSummary({ seller, numbers, defaults, wins, podiums, trophies, footer }: MyCardSummaryProps) {
  const score = displayScore(averageScore(numbers, defaults).overall);
  const tier = tierForScore(score);
  const profile = `/vendedores/${seller.id}`;

  const stats = [
    { label: "Vitórias", value: wins },
    { label: "Pódios", value: podiums },
    { label: "Carros", value: `${seller.collectionCount}/${SEASON_CARS}` },
  ];

  return (
    <section aria-labelledby="my-card-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <div className="grid grid-cols-2 items-center gap-4">
        <div className="mx-auto w-full max-w-52">
          <FramedCard seller={seller} numbers={numbers} defaults={defaults}>
            <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-3 text-center">
          <div className="flex min-w-0 flex-col items-center gap-1">
            <p className="text-sm text-muted">Minha carta</p>
            <h2 id="my-card-title" className="race w-full truncate text-2xl leading-tight">
              {seller.name.split(" ")[0]}
            </h2>
            <p className="text-sm text-muted tabular-nums">Nº {seller.raceNumber}</p>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="race text-6xl leading-none tabular-nums">{score}</span>
            <span className="text-xs text-muted">nota geral</span>
            <TierBadge tier={tier} size="sm" />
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

      {!seller.photoUrl && (
        <Link href="/eu" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-kerb-red text-sm font-semibold text-white">
          <Camera className="size-4" strokeWidth={1.75} aria-hidden />
          Pôr sua foto na carta
        </Link>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Link href={profile} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
          <ChartColumn className="size-4" strokeWidth={1.75} aria-hidden />
          Estatísticas
        </Link>
        <Link
          href={profile}
          aria-label={`Troféus: ${trophies}`}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold"
        >
          <Trophy className="size-4 text-gold" strokeWidth={1.75} aria-hidden />
          Troféus
          <span className="rounded-md bg-night px-1.5 text-xs tabular-nums">{trophies}</span>
        </Link>
      </div>

      {footer}
    </section>
  );
}

