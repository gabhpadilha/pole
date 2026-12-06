"use client";

import { useRef } from "react";
import { Calculator, ChevronDown, X } from "lucide-react";
import { useScoreSettings } from "@/hooks/use-score-settings";
import { formatMoneyShort } from "@/lib/format";
import {
  GOAL_SCORE,
  PILLARS,
  type ScoreSettings,
  averageScore,
  type SellerNumbers,
  type StatKey,
  cardScore,
  displayScore,
  pillarScores,
  statValues,
  totalWeight,
} from "@/lib/score";

type StatementMonth = { month: string; label: string; numbers: SellerNumbers };

type ScoreStatementProps = {
  firstName: string;
  /** GPs fechados, do mais novo ao mais antigo. */
  months: StatementMonth[];
  defaults: ScoreSettings;
};

/** Como cada estatística aparece no demonstrativo, em palavras de vendedor. */
const LINES: Record<Exclude<StatKey, "constancy">, { label: string; show: (value: number) => string }> = {
  volume: { label: "Carros vendidos", show: (value) => `${Math.round(value)} ${Math.round(value) === 1 ? "carro" : "carros"}` },
  carTicket: { label: "Ticket médio do carro", show: formatMoneyShort },
  accessories: { label: "Acessórios vendidos", show: formatMoneyShort },
  penetration: { label: "Carros que saíram com acessório", show: (value) => `${Math.round(value)}%` },
  ticket: { label: "Acessório por carro", show: formatMoneyShort },
  finance: { label: "Carros financiados pela loja", show: (value) => `${Math.round(value)}%` },
};

const decimal = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Barrinha de 0 a 100 com a marca da meta (70). */
function ScoreBar({ score }: { score: number }) {
  return (
    <span aria-hidden className="relative block h-2 rounded-full bg-night">
      <span className="absolute inset-y-0 left-0 rounded-full bg-kerb-red" style={{ width: `${Math.min(100, score)}%` }} />
      <span className="absolute -inset-y-1 w-0.5 bg-gold" style={{ left: `${GOAL_SCORE}%` }} />
    </span>
  );
}

/** Botão "Demonstrativo do cálculo da nota" e o modal: a nota geral (média dos meses) e a conta de cada nota do mês. */
export function ScoreStatement({ firstName, months, defaults }: ScoreStatementProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { settings } = useScoreSettings(defaults);
  const general = displayScore(averageScore(months.map((item) => item.numbers), settings).overall);
  const monthScores = months.map((item) => ({ ...item, score: displayScore(cardScore(item.numbers, settings).overall) }));

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="chamfer-sm flex h-12 w-full items-center justify-center gap-2 bg-surface-2 text-sm font-semibold"
      >
        <Calculator className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />
        Demonstrativo do cálculo da nota
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="statement-title"
        className="m-auto w-[min(94vw,26rem)] bg-transparent p-0 text-ink backdrop:bg-night/80 backdrop:backdrop-blur-sm"
      >
        <div className="chamfer relative flex max-h-[88dvh] flex-col gap-4 overflow-y-auto bg-surface-1 p-5">
          <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-muted uppercase">Demonstrativo</p>
              <h2 id="statement-title" className="race text-2xl leading-tight">
                Como sai a nota de {firstName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Fechar"
              className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center text-muted"
            >
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
          </div>

          <section aria-label="Nota geral" className="flex items-center gap-4 rounded-lg bg-night/60 p-4">
            <span className="race text-6xl leading-none tabular-nums">{general}</span>
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">Nota geral</span>, a da carta: a média das notas de todos os meses. Não zera
              quando o mês vira.
            </p>
          </section>

          <Scale />

          <section aria-labelledby="months-title" className="flex flex-col gap-2">
            <h3 id="months-title" className="race text-lg uppercase">
              Nota de cada GP
            </h3>
            <p className="-mt-1 text-xs text-muted">Toque num GP para ver como saiu a nota dele.</p>
            <ul className="flex flex-col gap-2">
              {monthScores.map((item, index) => (
                <li key={item.month}>
                  <details open={index === 0} className="group chamfer-sm bg-surface-2">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-3 py-2 [&::-webkit-details-marker]:hidden">
                      <span className="flex-1 font-semibold">{item.label}</span>
                      <span className="race text-2xl leading-none tabular-nums" aria-label={`nota ${item.score}`}>
                        {item.score}
                      </span>
                      <ChevronDown
                        className="size-5 text-muted transition-transform group-open:rotate-180"
                        strokeWidth={1.5}
                        aria-hidden
                      />
                    </summary>
                    <div className="flex flex-col gap-3 px-3 pb-3">
                      <MonthDetail month={item} settings={settings} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="chamfer-sm h-12 bg-kerb-red font-semibold text-on-red"
          >
            Entendi
          </button>
        </div>
      </dialog>
    </>
  );
}

/** A régua da escola, uma vez só no topo da lista. */
function Scale() {
  return (
    <section className="flex flex-col gap-2 rounded-lg bg-night/60 p-3 text-sm">
      <p className="font-semibold">Cada número do mês vira nota de escola:</p>
      <div className="grid grid-cols-3 text-center">
        <span>
          <span className="race block text-lg">0</span>
          <span className="text-xs text-muted">nada vendido</span>
        </span>
        <span>
          <span className="race block text-lg text-gold">70</span>
          <span className="text-xs text-muted">bateu a meta</span>
        </span>
        <span>
          <span className="race block text-lg">100</span>
          <span className="text-xs text-muted">recorde da loja</span>
        </span>
      </div>
    </section>
  );
}

/** A composição de uma nota do mês: pilares com cada estatística e a conta final. */
function MonthDetail({ month, settings }: { month: StatementMonth; settings: ScoreSettings }) {
  const { numbers } = month;
  const values = statValues(numbers, settings);
  const { overall, stats } = cardScore(numbers, settings);
  const pillars = pillarScores(stats, settings.weights);
  const total = totalWeight(settings.weights) || 1;
  const score = displayScore(overall);

  return (
    <>
      {PILLARS.map((pillar) => {
        const result = pillars.find((item) => item.key === pillar.key);
        if (!result) return null;
        const share = Math.round((result.weight / total) * 100);
        return (
          <section key={pillar.key} aria-label={pillar.name} className="flex flex-col gap-3 rounded-lg bg-night/60 p-3">
            <header className="flex items-end justify-between gap-2">
              <span>
                <span className="race block text-lg leading-tight uppercase">{pillar.name}</span>
                <span className="text-xs text-muted">vale {share}% da nota</span>
              </span>
              <span className="race text-3xl leading-none tabular-nums">{displayScore(result.score)}</span>
            </header>
            <ul className="flex flex-col gap-3">
              {pillar.stats.map((key) => {
                if (key === "constancy") return null;
                const line = LINES[key];
                const rule = settings[key];
                const weight = settings.weights[key] || 0;
                return (
                  <li key={key} className="flex flex-col gap-1.5">
                    <span className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold">{line.label}</span>
                      <span className="shrink-0 tabular-nums">
                        nota <span className="race text-base">{displayScore(stats[key])}</span>
                      </span>
                    </span>
                    <ScoreBar score={stats[key]} />
                    <span className="text-xs text-muted tabular-nums">
                      Fez <span className="font-semibold text-ink">{line.show(values[key])}</span> · meta {line.show(rule.goal)} ·
                      recorde {line.show(rule.record)}
                      {pillar.stats.length > 1 && ` · peso ${Math.round((weight / total) * 100)}%`}
                    </span>
                  </li>
                );
              })}
            </ul>
            {pillar.key === "finance" && numbers.cars > 0 && (
              <p className="text-xs text-muted">
                {numbers.carsFinanced} de {numbers.cars} carros saíram financiados.
              </p>
            )}
          </section>
        );
      })}

      <section aria-label="Conta do mês" className="flex flex-col gap-2 rounded-lg border border-line p-3">
        <p className="race text-lg uppercase">Conta do mês</p>
        <ul className="flex flex-col gap-1 text-sm tabular-nums">
          {pillars.map((pillar) => (
            <li key={pillar.key} className="flex justify-between gap-2">
              <span>
                {pillar.name} {decimal(pillar.score)} × {Math.round((pillar.weight / total) * 100)}%
              </span>
              <span className="font-semibold">{decimal((pillar.score * pillar.weight) / total)} pts</span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between border-t border-line pt-2">
          <span className="font-semibold">Nota do mês</span>
          <span className="race text-3xl leading-none">{score}</span>
        </p>
        <p className="text-xs text-muted">
          Soma de {decimal(overall)}, arredondada. Só o recorde em tudo dá 100. Metas, recordes e pesos ficam em Regras, com o
          gerente.
        </p>
      </section>
    </>
  );
}
