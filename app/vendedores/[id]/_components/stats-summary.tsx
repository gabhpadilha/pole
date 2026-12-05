"use client";

import { useScoreSettings } from "@/hooks/use-score-settings";
import type { CardMonth } from "@/lib/card-data";
import { gpName, monthName } from "@/lib/format";
import { TIERS, tierForScore } from "@/lib/garage";
import { STATS, type SellerNumbers, type StatKey, type ScoreSettings, cardScore, displayScore } from "@/lib/score";
import { ScoreRadar } from "./score-radar";

type StatsSummaryProps = {
  name: string;
  /** Uma carta por GP encerrado, do mais novo ao mais antigo. */
  history: CardMonth[];
  /** Números de todos os vendedores no GP da carta: a média da loja. */
  storeNumbers: SellerNumbers[];
  defaults: ScoreSettings;
};

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

/** Resumo das estatísticas: próximo tier, 4 destaques e as 5 estatísticas da carta contra a média da loja. */
export function StatsSummary({ name, history, storeNumbers, defaults }: StatsSummaryProps) {
  const { settings } = useScoreSettings(defaults);
  const latest = history[0];
  if (!latest) return <p className="text-sm text-muted">A carta ganha números quando fechar o primeiro GP.</p>;

  const { overall, stats } = cardScore(latest.numbers, settings);
  const score = displayScore(overall);
  const tier = tierForScore(score);
  const nextTier = TIERS[tier.level + 1];

  const storeStats = storeNumbers.map((numbers) => cardScore(numbers, settings).stats);
  const storeAverages = Object.fromEntries(
    STATS.map(({ key }) => [key, average(storeStats.map((item) => item[key]))]),
  ) as Record<StatKey, number>;

  const scored = history.map((card) => ({ month: card.month, score: displayScore(cardScore(card.numbers, settings).overall) }));
  const best = scored.reduce((top, item) => (item.score > top.score ? item : top), scored[0]);
  const ranked = [...STATS].sort((a, b) => stats[b.key] - stats[a.key]);
  const strong = ranked[0];
  const weak = ranked.at(-1) ?? ranked[0];
  const goalsHit = history.filter((card) => card.numbers.cars >= settings.volume.goal).length;

  const highlights = [
    { label: "Melhor GP", value: String(best.score), detail: `nota em ${monthName(best.month).toLowerCase()}` },
    { label: "Ponto forte", value: strong.short, detail: `${Math.round(stats[strong.key])} de nota` },
    { label: "A melhorar", value: weak.short, detail: `${Math.round(stats[weak.key])} de nota` },
    { label: "Metas batidas", value: `${goalsHit}/${history.length}`, detail: "GPs com a meta de carros" },
  ];

  return (
    <>
      <section aria-labelledby="next-tier-title" className="chamfer-sm flex flex-col gap-2 bg-surface-1 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 id="next-tier-title" className="text-sm font-semibold">
            {nextTier ? `Próximo tier: ${nextTier.name}` : "Tier máximo"}
          </h3>
          <span className="text-sm text-muted tabular-nums">
            {nextTier ? `faltam ${nextTier.minScore - score} de nota` : `nota ${score}`}
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-night">
          <div
            className="h-full rounded-full"
            // Largura e cor saem da nota e do tier.
            style={{ width: `${nextTier ? Math.min(100, (score / nextTier.minScore) * 100) : 100}%`, background: tier.color }}
          />
        </div>
        <p className="text-xs text-muted">
          {nextTier
            ? `Nota ${nextTier.minScore} num GP abre o tier ${nextTier.name} para sempre.`
            : `Nota ${score} no ${gpName(latest.month)}: tier Elite.`}
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-2">
        {highlights.map((item) => (
          <div key={item.label} className="chamfer-sm flex min-w-0 flex-col gap-0.5 bg-surface-1 p-3">
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className="flex min-w-0 flex-col">
              <span className="race text-2xl leading-tight tabular-nums">{item.value}</span>
              <span className="text-xs text-muted">{item.detail}</span>
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="card-stats-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 id="card-stats-title" className="race text-lg uppercase">
            Estatísticas da carta
          </h3>
          <span className="text-xs text-muted">{gpName(latest.month)}</span>
        </div>
        <ScoreRadar stats={stats} storeAverages={storeAverages} name={name} />
        <p className="flex items-center justify-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-4 rounded-sm bg-kerb-red/60" />
            {name.split(" ")[0]}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-ink/70" />
            média da loja
          </span>
        </p>
        <ul className="flex flex-col gap-3">
          {STATS.map(({ key, short, name: statName }) => {
            const value = Math.round(stats[key]);
            const diff = value - Math.round(storeAverages[key]);
            return (
              <li key={key} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <span className="font-bold">{short}</span> <span className="text-muted">{statName}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">
                    <span className="race text-base not-italic">{value}</span>{" "}
                    <span className={`text-xs font-semibold ${diff >= 0 ? "text-gain" : "text-danger"}`}>
                      {diff >= 0 ? `+${diff}` : diff}
                    </span>
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-night">
                  <div className="h-full rounded-full bg-kerb-red" style={{ width: `${value}%` }} />
                  <span
                    aria-hidden
                    title="média da loja"
                    className="absolute -top-1 h-4 w-0.5 bg-ink"
                    style={{ left: `${Math.min(99, storeAverages[key])}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted">O traço branco em cada barra é a média da loja. A meta vale 70; o recorde, 100.</p>
      </section>
    </>
  );
}
