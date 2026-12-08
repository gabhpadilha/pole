import { Check } from "lucide-react";
import { FICHAS, type Mission } from "@/lib/economy";
import { formatMoney } from "@/lib/format";

/** Missões da semana (mantidas como estavam; só saíram do `box-view.tsx`). */
export function MissionList({ missions }: { missions: Mission[] }) {
  return (
    <section aria-labelledby="missions-title" className="flex flex-col gap-2">
      <h2 id="missions-title" className="race text-lg">
        Missões da semana
      </h2>
      <ul className="flex flex-col gap-2">
        {missions.map((mission) => (
          <MissionRow key={mission.id} mission={mission} />
        ))}
      </ul>
      <p className="text-sm text-muted">Novas missões na segunda.</p>
    </section>
  );
}

function MissionRow({ mission }: { mission: Mission }) {
  const money = mission.kind === "accessories";
  const percent = Math.min(100, (mission.progress / mission.target) * 100);
  return (
    <li className="chamfer-sm flex flex-col gap-2 bg-surface-1 p-3">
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
          +{FICHAS.mission}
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
