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
import { GOAL_SCORE, RECORD_SCORE, averageScore, displayScore } from "@/lib/score";
import { type ScorePoint, type StatProgress, careerTotals, scoreSeries, statProgress } from "@/lib/seller-stats";
import { getClosedMonths, getCurrentMonth, getSellers, isGpClosed } from "@/lib/store";
import type { Seller } from "@/lib/types";
import { getCareer } from "@/lib/trophies";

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
        <div className="w-full max-w-[19rem]">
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

function SectionTitle({ id, title, detail }: { id: string; title: string; detail?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <h2 id={id} className="race text-lg">
        {title}
      </h2>
      {detail && <span className="text-sm text-muted">{detail}</span>}
    </div>
  );
}

function Tile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-lg bg-surface-1 px-1 py-2">
      <dt className="truncate text-xs text-muted">{label}</dt>
      <dd className="race text-xl leading-tight tabular-nums">{value}</dd>
    </div>
  );
}

/** Dinheiro grande em pouco espaço: "R$" e "mil" pequenos, o número grande. */
function Money({ value }: { value: number }) {
  if (value < 1000) return <>{formatMoney(value)}</>;
  const thousands = (value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: value >= 100000 ? 0 : 1 });
  return (
    <>
      <span className="text-sm">R$ </span>
      {thousands}
      <span className="text-sm"> mil</span>
    </>
  );
}

function Figure({ label, value, detail }: { label: string; value: ReactNode; detail: string }) {
  return (
    <div className="chamfer-sm flex min-w-0 flex-col gap-0.5 bg-surface-1 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="race truncate text-2xl leading-tight tabular-nums">{value}</dd>
      <dd className="truncate text-xs text-muted">{detail}</dd>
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

/** Nota do mês GP a GP, com a linha da meta (70). */
function ScoreChart({ points }: { points: ScorePoint[] }) {
  if (points.length === 0) return null;
  const best = points.reduce((top, point) => (point.score > top.score ? point : top), points[0]);
  const last = points.at(-1);
  return (
    <section aria-labelledby="chart-title" className="flex flex-col gap-3">
      <SectionTitle id="chart-title" title="Nota do mês, GP a GP" detail={`melhor: ${formatScore(best.score)}`} />
      <div className="chamfer flex flex-col gap-2 bg-surface-1 p-4">
        <div className="relative h-40">
          <span
            aria-hidden
            className="absolute inset-x-0 border-t border-dashed border-muted/60"
            style={{ bottom: `${(GOAL_SCORE / RECORD_SCORE) * 100}%` }}
          />
          <span className="absolute left-0 text-xs text-muted" style={{ bottom: `calc(${GOAL_SCORE}% + 2px)` }}>
            meta
          </span>
          <ol className="absolute inset-0 flex items-end gap-1.5">
            {points.map((point) => {
              const labeled = point === best || point === last;
              return (
                <li
                  key={point.month}
                  title={`${gpName(point.month)}: nota ${formatScore(point.score)}, P${point.position}`}
                  className="relative flex h-full flex-1 flex-col justify-end"
                >
                  {labeled && (
                    <span className="absolute inset-x-0 text-center text-xs font-semibold tabular-nums" style={{ bottom: `calc(${Math.min(100, point.score)}% + 4px)` }}>
                      {formatScore(point.score)}
                    </span>
                  )}
                  <span
                    className={`block rounded-t-[4px] ${point.isCurrent ? "bg-kerb-red/45" : point === best ? "bg-kerb-red" : "bg-line"}`}
                    style={{ height: `${Math.max(2, Math.min(100, point.score))}%` }}
                  />
                </li>
              );
            })}
          </ol>
        </div>
        <ol aria-hidden className="flex gap-1.5">
          {points.map((point) => (
            <li key={point.month} className="flex-1 truncate text-center text-xs text-muted">
              {monthName(point.month).slice(0, 3)}
            </li>
          ))}
        </ol>
        <table className="sr-only">
          <caption>Nota do mês em cada GP</caption>
          <tbody>
            {points.map((point) => (
              <tr key={point.month}>
                <th scope="row">{gpName(point.month)}</th>
                <td>{formatScore(point.score)}</td>
                <td>P{point.position}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {points.some((point) => point.isCurrent) && <p className="text-xs text-muted">A barra clara é o GP de agora, ainda em andamento.</p>}
      </div>
    </section>
  );
}
