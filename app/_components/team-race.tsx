import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { gpName, pluralize } from "@/lib/format";
import { MANAGER_FICHAS } from "@/lib/team-fichas";
import type { TeamGp } from "@/lib/team";

/** O destaque do Início para o chefe de equipe: a equipe no GP e as fichas que ela já rendeu. */
export function TeamRace({ gp, daysLeft }: { gp: TeamGp; daysLeft: number }) {
  const percent = gp.goal > 0 ? Math.min(100, Math.round((gp.cars / gp.goal) * 100)) : 0;
  const bonuses = [
    {
      label: `${gp.onGoal} de ${gp.sellers} na meta de carros`,
      value: gp.onGoal * MANAGER_FICHAS.perSellerOnGoal,
      done: gp.onGoal > 0,
      hint: `+${MANAGER_FICHAS.perSellerOnGoal} cada`,
    },
    { label: "Meta da loja", value: MANAGER_FICHAS.teamGoal, done: gp.teamGoalHit, hint: undefined },
    { label: "Recorde da loja", value: MANAGER_FICHAS.storeRecord, done: gp.recordBroken, hint: undefined },
  ];

  return (
    <Link href="/gp" className="chamfer relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-4">
      <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-muted">Sua equipe no {gpName(gp.month)}</span>
          <span className="race text-6xl leading-none tabular-nums">
            {gp.cars}
            <span className="text-2xl text-muted">/{gp.goal}</span>
          </span>
          <span className="text-sm text-muted">carros da loja</span>
        </div>
        <div className="flex flex-col items-end text-right">
          <span className="text-sm font-medium text-muted">Fichas a receber</span>
          <span className="race text-4xl leading-none text-gold tabular-nums">{gp.carFichas + gp.bonusFichas}</span>
          <span className="text-xs text-muted">{MANAGER_FICHAS.perCar} por carro + bônus, no fim do GP</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full -skew-x-12 bg-ink" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-sm text-muted tabular-nums">{percent}% da meta da loja</span>
      </div>

      <p className="-mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Bônus no fim do GP</p>
      <ul className="flex flex-col gap-1.5">
        {bonuses.map((bonus) => (
          <li key={bonus.label} className="flex items-center justify-between gap-3 rounded-lg bg-night/60 px-3 py-2 text-sm">
            <span className={bonus.done ? "font-semibold" : "text-muted"}>{bonus.label}</span>
            <span className={`tabular-nums ${bonus.done ? "font-semibold text-gain" : "text-muted"}`}>
              {bonus.done || !bonus.hint ? `+${bonus.value}` : bonus.hint}
            </span>
          </li>
        ))}
      </ul>

      <span className="flex items-center justify-between text-sm text-muted">
        {pluralize(daysLeft, "dia", "dias")} para a bandeirada
        <span className="flex items-center gap-0.5 font-semibold text-ink">
          Ver corrida
          <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
      </span>
    </Link>
  );
}
