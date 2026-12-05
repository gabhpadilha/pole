"use client";

import { useScoreSettings } from "@/hooks/use-score-settings";
import type { CardMonth } from "@/lib/card-data";
import { monthName } from "@/lib/format";
import { tierForScore } from "@/lib/garage";
import { GOAL_SCORE, type ScoreSettings, cardScore, displayScore } from "@/lib/score";

type ScoreChartProps = { history: CardMonth[]; defaults: ScoreSettings };

/** Nota da carta GP a GP, em barras na cor do tier, com a linha da meta (70). */
export function ScoreChart({ history, defaults }: ScoreChartProps) {
  const { settings } = useScoreSettings(defaults);
  const bars = [...history]
    .reverse()
    .map((card) => ({ month: card.month, score: displayScore(cardScore(card.numbers, settings).overall) }));

  return (
    <section aria-labelledby="score-chart-title" className="chamfer-sm flex flex-col gap-3 bg-surface-1 p-4">
      <h3 id="score-chart-title" className="race text-lg uppercase">
        Nota por GP
      </h3>
      <div className="relative h-40">
        <span
          aria-hidden
          className="absolute inset-x-0 border-t border-dashed border-muted"
          style={{ bottom: `${GOAL_SCORE}%` }}
        />
        <span className="absolute right-0 text-xs text-muted" style={{ bottom: `calc(${GOAL_SCORE}% + 2px)` }}>
          meta
        </span>
        <ol className="relative flex h-full items-end gap-1.5">
          {bars.map((bar) => (
            <li key={bar.month} className="flex h-full flex-1 flex-col justify-end">
              <span className="race text-center text-xs not-italic tabular-nums">{bar.score}</span>
              <span
                className="block rounded-t-sm"
                style={{ height: `${bar.score}%`, background: tierForScore(bar.score).color }}
                title={`${monthName(bar.month)}: nota ${bar.score}`}
              />
            </li>
          ))}
        </ol>
      </div>
      <ol className="flex gap-1.5">
        {bars.map((bar) => (
          <li key={bar.month} className="flex-1 text-center text-xs text-muted">
            {monthName(bar.month).slice(0, 3)}
          </li>
        ))}
      </ol>
    </section>
  );
}
