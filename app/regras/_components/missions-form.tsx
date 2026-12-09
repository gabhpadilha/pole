"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { saveMissionSettings } from "@/app/gestao/_actions/manager";
import {
  MISSION_KINDS,
  MISSION_LABELS,
  MISSION_LIMITS,
  MISSION_SUGGESTIONS,
  type MissionKind,
  type MissionRule,
  type MissionSettings,
  isValidMissionRule,
} from "@/lib/economy";

/**
 * Missões da semana em Regras (pedido do dono em 2026-12-09): o gerente liga ou desliga,
 * escolhe os desafios e diz a meta da semana e as fichas de cada um.
 */
export function MissionsForm({ initial }: { initial: MissionSettings }) {
  const [isPending, startTransition] = useTransition();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [rules, setRules] = useState<MissionRule[]>(initial.rules);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const invalid = rules.filter((rule) => !isValidMissionRule(rule));
  const canSave = !enabled || (rules.length > 0 && invalid.length === 0);
  const weekly = rules.reduce((sum, rule) => sum + (Number.isFinite(rule.fichas) ? rule.fichas : 0), 0);

  function change(next: () => void) {
    setMessage(null);
    next();
  }

  function handleToggle(kind: MissionKind) {
    change(() =>
      setRules((current) =>
        current.some((rule) => rule.kind === kind)
          ? current.filter((rule) => rule.kind !== kind)
          : MISSION_KINDS.flatMap((item) =>
              item === kind ? [MISSION_SUGGESTIONS[kind]] : current.filter((rule) => rule.kind === item),
            ),
      ),
    );
  }

  function handleNumber(kind: MissionKind, field: "target" | "fichas", value: string) {
    change(() => setRules((current) => current.map((rule) => (rule.kind === kind ? { ...rule, [field]: Number(value) } : rule))));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    startTransition(async () => {
      const result = await saveMissionSettings({ enabled, rules: enabled ? rules : [] });
      setMessage(result.ok ? { ok: true, text: "Missões salvas" } : { ok: false, text: result.message });
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="chamfer flex flex-col gap-4 bg-surface-1 p-4" aria-labelledby="missions-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 id="missions-title" className="race text-xl">
            Missões da semana
          </h2>
          <span className="text-sm text-muted">{enabled ? "Ligadas para a equipe" : "Desligadas: ninguém vê missões"}</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-labelledby="missions-title"
          onClick={() => change(() => setEnabled((value) => !value))}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${enabled ? "bg-gain" : "bg-line"}`}
        >
          <span
            aria-hidden
            className={`absolute top-1 left-1 size-6 rounded-full bg-ink shadow transition-transform ${enabled ? "translate-x-6" : ""}`}
          />
        </button>
      </div>

      {enabled && (
        <>
          <ul className="flex flex-col gap-2">
            {MISSION_KINDS.map((kind) => {
              const rule = rules.find((item) => item.kind === kind);
              const money = kind === "accessories";
              return (
                <li key={kind} className={`flex flex-col gap-3 rounded-lg p-3 ${rule ? "bg-surface-2" : "bg-night/50"}`}>
                  <button
                    type="button"
                    aria-pressed={rule !== undefined}
                    onClick={() => handleToggle(kind)}
                    className="flex min-h-11 items-center gap-3 text-left"
                  >
                    <span
                      aria-hidden
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md ${rule ? "bg-gain text-on-bright" : "border border-line"}`}
                    >
                      {rule && <Check className="size-4" strokeWidth={3} />}
                    </span>
                    <span className={`font-semibold ${rule ? "" : "text-muted"}`}>{MISSION_LABELS[kind]}</span>
                  </button>
                  {rule && (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-sm font-semibold">
                        {money ? "Meta na semana (R$)" : "Meta na semana"}
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={MISSION_LIMITS.maxTarget}
                          step={money ? 500 : 1}
                          value={Number.isFinite(rule.target) ? rule.target : ""}
                          onChange={(event) => handleNumber(kind, "target", event.target.value)}
                          className="h-11 rounded-sm border border-line bg-night px-3 text-base tabular-nums"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-sm font-semibold">
                        Fichas que paga
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={MISSION_LIMITS.maxFichas}
                          value={Number.isFinite(rule.fichas) ? rule.fichas : ""}
                          onChange={(event) => handleNumber(kind, "fichas", event.target.value)}
                          className="h-11 rounded-sm border border-line bg-night px-3 text-base tabular-nums"
                        />
                      </label>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {rules.length === 0 ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Marque pelo menos uma missão, ou desligue as missões.
            </p>
          ) : invalid.length > 0 ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              A meta precisa ser maior que zero, e as fichas, de 1 a {MISSION_LIMITS.maxFichas}.
            </p>
          ) : (
            <p className="text-sm text-muted">
              Cada vendedor pode ganhar até <b className="text-ink tabular-nums">{weekly} fichas</b> por semana com as missões. As
              missões que já saíram nesta semana não mudam.
            </p>
          )}
        </>
      )}

      <button
        type="submit"
        disabled={!canSave || isPending}
        className="h-11 w-full -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-40"
      >
        <span className="inline-block skew-x-10">Salvar missões</span>
      </button>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`text-sm font-semibold ${message.ok ? "text-gain" : "text-danger"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
