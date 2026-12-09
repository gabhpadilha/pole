import type { ReactNode } from "react";
import { FramedCard } from "@/components/profile/framed-card";
import { HistoryTable } from "@/components/profile/history-table";
import { ScoreStatement } from "@/components/profile/score-statement";
import { StatsSummary } from "@/components/profile/stats-summary";
import { SellerCard } from "@/components/seller-card";
import { TierBadge } from "@/components/tier-badge";
import { getAllMonthsNumbers, getCardHistory, getCardMonth, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { SEASON_CARS } from "@/lib/event-cars";
import { formatMoney, formatScore, gpName, monthName, pluralize } from "@/lib/format";
import { tierForScore } from "@/lib/garage";
import { averageScore, displayScore } from "@/lib/score";
import { type ScorePoint, type StatProgress, careerTotals, scoreSeries, statProgress } from "@/lib/seller-stats";
import { getClosedMonths, getCurrentMonth, getSellers, isGpClosed } from "@/lib/store";
import type { Seller } from "@/lib/types";
import { getCareer } from "@/lib/trophies";
import { Figure, Money, ScoreChart, SectionTitle, Tile } from "./stat-parts";

/**
 * Estatísticas do piloto (tarefa 5, 2026-12-10): a vitrine com a carta e, embaixo, os números
 * gerenciais. Abre pelo atalho do Início e pela classificação; serve também para o gerente
 * acompanhar cada vendedor.
 */
export function StatsView({ seller, cardActions }: { seller: Seller; cardActions?: ReactNode }) {
  const defaults = getDefaultSettings();
  const numbers = getAllMonthsNumbers(seller.id);
  const score = displayScore(averageScore(numbers, defaults).overall);
  const career = getCareer(seller.id);
  const totals = careerTotals(seller.id);
  const current = getCurrentMonth();
  const live = !isGpClosed(current);
  const currentRow = scoreSeries(seller.id).find((point) => point.month === current);
  const cardMonth = getCardMonth();

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section aria-labelledby="stats-title" className="flex flex-col items-center gap-4 lg:sticky lg:top-8 lg:col-span-5">
        <div className="w-full max-w-[18rem]">
          <FramedCard seller={seller} numbers={numbers} defaults={defaults}>
            <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 id="stats-title" className="race text-3xl leading-tight">
            {seller.name}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className="tabular-nums">Nº {seller.raceNumber}</span>
            <TierBadge tier={tierForScore(score)} size="sm" />
          </p>
        </div>
        <dl className="grid w-full grid-cols-4 gap-2">
          <Tile label="Nota geral" value={score} />
          <Tile label="Vitórias" value={career.wins} />
          <Tile label="Pódios" value={career.podiums} />
          <Tile label="Carros" value={`${seller.collectionCount}/${SEASON_CARS}`} />
        </dl>
        {cardActions}
      </section>

      <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
        {live && currentRow && (
          <CurrentGp month={current} point={currentRow} stats={statProgress(seller.id, current, defaults)} />
        )}

        <ScoreChart points={scoreSeries(seller.id)} />

        {cardMonth && (
          <div className="flex flex-col gap-6">
            <StatsSummary
              history={getCardHistory(seller.id)}
              storeNumbers={getSellers().map((item) => getSellerNumbers(item.id, cardMonth))}
              defaults={defaults}
            />
          </div>
        )}

        <section aria-labelledby="career-title" className="flex flex-col gap-3">
          <SectionTitle id="career-title" title="Carreira" detail={pluralize(totals.months, "GP", "GPs")} />
          <dl className="grid grid-cols-2 gap-2">
            <Figure label="Carros vendidos" value={String(totals.cars)} detail={`${formatScore(totals.averageCars)} por mês`} />
            <Figure label="Em acessórios" value={<Money value={totals.accessories} />} detail={`${formatMoney(totals.ticket)} por carro`} />
            <Figure label="Financiados na loja" value={`${Math.round(totals.financePercent)}%`} detail="dos carros vendidos" />
            <Figure label="Com acessório" value={`${Math.round(totals.penetrationPercent)}%`} detail="dos carros vendidos" />
            <Figure
              label="Melhor mês em carros"
              value={career.bestCars ? String(career.bestCars.value) : "–"}
              detail={career.bestCars ? monthName(career.bestCars.month) : "nenhum GP fechado"}
            />
            <Figure
              label="Melhor mês em acessórios"
              value={career.bestAccessories ? <Money value={career.bestAccessories.value} /> : "–"}
              detail={career.bestAccessories ? monthName(career.bestAccessories.month) : "nenhum GP fechado"}
            />
            {totals.financeReturn > 0 && (
              <Figure label="Retorno do F&I" value={<Money value={totals.financeReturn} />} detail="nos financiamentos" />
            )}
          </dl>
        </section>

        <ScoreStatement
          firstName={seller.name.split(" ")[0]}
          months={getClosedMonths().map((month, index) => ({ month, label: `${gpName(month)} de ${month.slice(0, 4)}`, numbers: numbers[index] }))}
          defaults={defaults}
        />

        <HistoryTable career={career} />
      </div>
    </div>
  );
}

/** O GP de agora: posição, nota do mês e cada estatística contra a meta e o recorde. */
function CurrentGp({ month, point, stats }: { month: string; point: ScorePoint; stats: StatProgress[] }) {
  const counted = stats.filter((stat) => stat.weight > 0);
  const extra = stats.filter((stat) => !(stat.weight > 0));
  return (
    <section aria-labelledby="current-title" className="flex flex-col gap-3">
      <SectionTitle id="current-title" title={gpName(month)} detail="em andamento" />
      <div className="chamfer relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <div className="flex items-end justify-between gap-3 pt-1">
          <div className="flex flex-col">
            <span className="text-sm text-muted">Posição</span>
            <span className="race text-5xl leading-none tabular-nums">P{point.position}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-sm text-muted">Nota do mês</span>
            <span className="race text-5xl leading-none tabular-nums">{formatScore(point.score)}</span>
          </div>
        </div>
        <ul className="flex flex-col gap-4">
          {[...counted, ...extra].map((stat) => (
            <StatRow key={stat.key} stat={stat} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function StatRow({ stat }: { stat: StatProgress }) {
  // A barra vai de zero ao recorde; o risco marca a meta.
  const fill = Math.min(100, (stat.value / stat.record) * 100);
  const goalAt = Math.min(100, (stat.goal / stat.record) * 100);
  const reached = stat.value >= stat.goal;
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 text-sm">
          <b className="font-bold">{stat.short}</b> <span className="text-muted">{stat.name}</span>
        </span>
        <span className="race shrink-0 text-lg tabular-nums">{stat.show(stat.value)}</span>
      </div>
      <div className="relative h-2.5 rounded-full bg-night">
        <div className={`h-full rounded-full ${reached ? "bg-gain" : "bg-kerb-red"}`} style={{ width: `${fill}%` }} />
        <span aria-hidden className="absolute -top-1 h-4.5 w-0.5 bg-ink" style={{ left: `${goalAt}%` }} />
      </div>
      <div className="flex items-baseline justify-between gap-3 text-xs text-muted">
        <span className={reached ? "font-semibold text-gain" : ""}>{stat.status}</span>
        <span className="shrink-0 tabular-nums">
          {stat.weight > 0 ? `peso ${stat.weight}%` : "fora da nota"}
        </span>
      </div>
    </li>
  );
}

