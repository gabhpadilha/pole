import { Check, ChevronDown, Flag } from "lucide-react";
import type { Mission } from "@/lib/economy";
import { formatMoney } from "@/lib/format";

/**
 * Missões da semana no pé do card "Minha carta" (saíram do Box em 2026-12-09, pedido do dono:
 * "ao invés de ficar uma página só para objetivo, pode ficar ali"). Fechada, é uma linha com o
 * placar; aberta, mostra cada missão com a barra de progresso.
 */
export function MissionList({ missions }: { missions: Mission[] }) {
  const done = missions.filter((mission) => mission.done).length;
  const total = missions.reduce((sum, mission) => sum + mission.fichas, 0);
  const summary =
    done === missions.length ? "Todas cumpridas. Novas na segunda." : `${done} de ${missions.length} cumpridas · valem até ${total} fichas`;
  return (
    <details className="group chamfer-sm bg-night/60 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-3 [&::-webkit-details-marker]:hidden">
        <Flag className="size-5 shrink-0 text-kerb-red" strokeWidth={1.75} aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold">Missões da semana</span>
          <span className="truncate text-xs text-muted">{summary}</span>
        </span>
        <span role="img" aria-label={`${done} de ${missions.length} cumpridas`} className="flex shrink-0 gap-1">
          {missions.map((mission) => (
            <span key={mission.id} className={`h-2 w-3 -skew-x-12 ${mission.done ? "bg-gain" : "bg-line"}`} />
          ))}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" strokeWidth={1.75} aria-hidden />
      </summary>
      <div className="flex flex-col gap-2 px-3 pb-3">
        <ul className="flex flex-col gap-2">
          {missions.map((mission) => (
            <MissionRow key={mission.id} mission={mission} />
          ))}
        </ul>
        <p className="text-xs text-muted">Novas missões na segunda.</p>
      </div>
    </details>
  );
}

function MissionRow({ mission }: { mission: Mission }) {
  const money = mission.kind === "accessories";
  const percent = Math.min(100, (mission.progress / mission.target) * 100);
  return (
    <li className="flex flex-col gap-2 rounded-lg bg-surface-2 p-3">
      <div className="flex items-center gap-3">
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
            mission.done ? "bg-gain text-on-bright" : "border border-line"
          }`}
          aria-hidden
        >
          {mission.done && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span className={`min-w-0 flex-1 font-semibold ${mission.done ? "text-muted" : ""}`}>
          {mission.title}
          {mission.done && <span className="sr-only"> (cumprida)</span>}
        </span>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums ${
            mission.done ? "bg-gain/20 text-gain" : "bg-surface-2 text-ink"
          }`}
        >
          +{mission.fichas}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <span className={mission.done ? "bg-gain" : "bg-ink"} style={{ width: `${percent}%` }} />
        </span>
        <span className="text-xs text-muted tabular-nums">
          {money ? `${formatMoney(mission.progress)} / ${formatMoney(mission.target)}` : `${mission.progress}/${mission.target}`}
        </span>
      </div>
    </li>
  );
}
