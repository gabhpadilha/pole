import type { ReactNode } from "react";
import { formatMoney, formatScore, gpName, monthName } from "@/lib/format";
import { GOAL_SCORE, RECORD_SCORE } from "@/lib/score";

/** Um ponto do gráfico da nota: a do piloto (com a posição) ou a da loja (chefe de equipe). */
export type ChartPoint = { month: string; score: number; position?: number; isCurrent: boolean };

export function SectionTitle({ id, title, detail }: { id: string; title: string; detail?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <h2 id={id} className="race text-lg">
        {title}
      </h2>
      {detail && <span className="text-sm text-muted">{detail}</span>}
    </div>
  );
}

export function Tile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-lg bg-surface-1 px-1 py-2">
      <dt className="truncate text-xs text-muted">{label}</dt>
      <dd className="race text-xl leading-tight tabular-nums">{value}</dd>
    </div>
  );
}

/** Dinheiro grande em pouco espaço: "R$" e "mil" pequenos, o número grande. */
export function Money({ value }: { value: number }) {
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

export function Figure({ label, value, detail }: { label: string; value: ReactNode; detail: string }) {
  return (
    <div className="chamfer-sm flex min-w-0 flex-col gap-0.5 bg-surface-1 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="race truncate text-2xl leading-tight tabular-nums">{value}</dd>
      <dd className="truncate text-xs text-muted">{detail}</dd>
    </div>
  );
}

/** Nota do mês GP a GP, com a linha da meta (70). */
export function ScoreChart({ points, title = "Nota do mês, GP a GP" }: { points: ChartPoint[]; title?: string }) {
  if (points.length === 0) return null;
  const best = points.reduce((top, point) => (point.score > top.score ? point : top), points[0]);
  const last = points.at(-1);
  return (
    <section aria-labelledby="chart-title" className="flex flex-col gap-3">
      <SectionTitle id="chart-title" title={title} detail={`melhor: ${formatScore(best.score)}`} />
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
                  title={`${gpName(point.month)}: nota ${formatScore(point.score)}${point.position ? `, P${point.position}` : ""}`}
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
                {point.position !== undefined && <td>P{point.position}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {points.some((point) => point.isCurrent) && <p className="text-xs text-muted">A barra clara é o GP de agora, ainda em andamento.</p>}
      </div>
    </section>
  );
}
