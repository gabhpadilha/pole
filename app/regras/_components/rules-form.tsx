"use client";

import { useState } from "react";
import { writeLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import { formatMoney } from "@/lib/format";
import { GOAL_SCORE, RECORD_SCORE, STATS, type ScoreSettings, type StatKey, totalWeight } from "@/lib/score";
import { SETTINGS_KEY } from "@/lib/storage-keys";

/** Como cada estatística é medida, para explicar quanto vale cada pedaço. */
const UNITS: Record<StatKey, { step: number; each: string; show: (value: number) => string }> = {
  volume: { step: 1, each: "carro", show: (value) => `${value} carros` },
  carTicket: { step: 1000, each: "R$ 1.000", show: formatMoney },
  accessories: { step: 1000, each: "R$ 1.000", show: formatMoney },
  finance: { step: 1, each: "ponto de %", show: (value) => `${value}%` },
  penetration: { step: 1, each: "ponto de %", show: (value) => `${value}%` },
  ticket: { step: 100, each: "R$ 100", show: formatMoney },
  constancy: { step: 1, each: "mês", show: (value) => `${value} meses` },
};

const points = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

export function RulesForm({ defaults }: { defaults: ScoreSettings }) {
  const { settings, isCustom } = useScoreSettings(defaults);
  // Fica aqui em cima porque o formulário é recriado quando as regras salvas mudam.
  const [isSaved, setIsSaved] = useState(false);
  return (
    <Form
      key={JSON.stringify(settings)}
      initial={settings}
      isCustom={isCustom}
      isSaved={isSaved}
      setIsSaved={setIsSaved}
    />
  );
}

type FormProps = {
  initial: ScoreSettings;
  isCustom: boolean;
  isSaved: boolean;
  setIsSaved: (isSaved: boolean) => void;
};

function Form({ initial, isCustom, isSaved, setIsSaved }: FormProps) {
  const [draft, setDraft] = useState(initial);

  const invalid = STATS.filter(({ key }) => !(draft[key].goal > 0) || !(draft[key].record > draft[key].goal));
  const weightSum = totalWeight(draft.weights);
  const weightInvalid = weightSum !== 100 || STATS.some(({ key }) => !(draft.weights[key] >= 0));
  const canSave = invalid.length === 0 && !weightInvalid;
  const inScore = STATS.filter(({ key }) => draft.weights[key] > 0);
  const outOfScore = STATS.filter(({ key }) => !(draft.weights[key] > 0));

  function handleWeight(key: StatKey, value: string) {
    setIsSaved(false);
    setDraft((current) => ({ ...current, weights: { ...current.weights, [key]: Number(value) } }));
  }

  function handleRule(key: StatKey, field: "goal" | "record", value: string) {
    setIsSaved(false);
    setDraft((current) => ({ ...current, [key]: { ...current[key], [field]: Number(value) } }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    setIsSaved(writeLocalValue(SETTINGS_KEY, JSON.stringify(draft)));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      {STATS.map(({ key, short, name }) => {
        const rule = draft[key];
        const unit = UNITS[key];
        const isValid = !invalid.some((item) => item.key === key);
        const below = (GOAL_SCORE / rule.goal) * unit.step;
        const above = ((RECORD_SCORE - GOAL_SCORE) / (rule.record - rule.goal)) * unit.step;
        return (
          <fieldset key={key} className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
            <legend className="sr-only">{name}</legend>
            <div className="flex items-baseline gap-2">
              <span className="race text-xl">{short}</span>
              <span className="text-sm text-muted">{name}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Meta (vale 70)
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={unit.step}
                  value={Number.isFinite(rule.goal) ? rule.goal : ""}
                  onChange={(event) => handleRule(key, "goal", event.target.value)}
                  className="h-11 rounded-sm border border-line bg-surface-2 px-3 text-base tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Recorde (vale 100)
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={unit.step}
                  value={Number.isFinite(rule.record) ? rule.record : ""}
                  onChange={(event) => handleRule(key, "record", event.target.value)}
                  className="h-11 rounded-sm border border-line bg-surface-2 px-3 text-base tabular-nums"
                />
              </label>
            </div>
            <label className="flex items-center justify-between gap-3 text-sm font-semibold">
              Peso na nota do mês (%)
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={Number.isFinite(draft.weights[key]) ? draft.weights[key] : ""}
                onChange={(event) => handleWeight(key, event.target.value)}
                className="h-11 w-24 rounded-sm border border-line bg-surface-2 px-3 text-base tabular-nums"
              />
            </label>
            {isValid ? (
              <p className="text-sm text-muted">
                Até {unit.show(rule.goal)}, cada {unit.each} vale <b className="text-ink">{points(below)}</b> pontos.
                Depois, até {unit.show(rule.record)}, cada {unit.each} a mais vale{" "}
                <b className="text-ink">{points(above)}</b>.
              </p>
            ) : (
              <p role="alert" className="text-sm font-semibold text-danger">
                O recorde precisa ser maior que a meta.
              </p>
            )}
          </fieldset>
        );
      })}

      <section aria-labelledby="weights-title" className="chamfer flex flex-col gap-2 bg-surface-1 p-4">
        <h2 id="weights-title" className="race text-xl">
          Como fica a nota
        </h2>
        <p className={`text-sm font-semibold tabular-nums ${weightSum === 100 ? "text-gain" : "text-danger"}`}>
          Pesos somam {Number.isFinite(weightSum) ? weightSum : "–"}% {weightSum === 100 ? "" : "(precisam somar 100%)"}
        </p>
        <p className="text-sm text-muted">
          Nota do mês = {inScore.map(({ key, short }) => `${short} × ${draft.weights[key]}%`).join(" + ") || "–"}.
          {outOfScore.length > 0 &&
            ` ${outOfScore.map(({ short }) => short).join(", ")} ${outOfScore.length === 1 ? "aparece" : "aparecem"} nas estatísticas, mas não ${outOfScore.length === 1 ? "entra" : "entram"} na conta.`}
          {" "}A nota do mês decide o GP. A nota geral, a da carta, é a média das notas do mês de todos os GPs.
        </p>
      </section>

      <div className="sticky bottom-20 bg-night/90 py-2 backdrop-blur">
        <button
          type="submit"
          disabled={!canSave}
          className="h-11 w-full -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-40"
        >
          <span className="inline-block skew-x-10">{isSaved ? "Regras salvas" : "Salvar regras"}</span>
        </button>
      </div>
      {isCustom && (
        <button
          type="button"
          onClick={() => {
            setIsSaved(false);
            writeLocalValue(SETTINGS_KEY, null);
          }}
          className="h-11 text-sm font-semibold text-muted underline underline-offset-4"
        >
          Voltar às regras padrão
        </button>
      )}
    </form>
  );
}
