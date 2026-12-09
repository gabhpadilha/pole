import { gpName } from "@/lib/format";
import type { Trophy } from "@/lib/trophies";
import { trophyCategory, trophyName, trophyResult } from "@/lib/trophy-labels";
import { TrophyEmblem } from "./trophy-emblem";

/** O troféu mais recente em destaque, com o emblema grande. */
export function LatestTrophy({ trophy }: { trophy: Trophy }) {
  const result = trophyResult(trophy);
  return (
    <section
      aria-labelledby="latest-trophy-title"
      className="chamfer relative flex flex-col items-center gap-4 overflow-hidden bg-surface-1 p-5 sm:flex-row sm:gap-8"
    >
      <div aria-hidden className="pointer-events-none absolute -top-16 left-1/2 size-72 -translate-x-1/2 rounded-full bg-ink/5 blur-3xl" />
      <TrophyEmblem category={trophyCategory(trophy)} position={trophy.position} month={trophy.month} art className="relative h-40 w-32 shrink-0" />
      <div className="relative flex w-full flex-col gap-3 text-center sm:text-left">
        <div>
          <p className="text-xs font-semibold tracking-wide text-kerb-red uppercase">Último troféu</p>
          <h2 id="latest-trophy-title" className="race text-2xl leading-tight">
            {trophyName(trophy)}
          </h2>
          <p className="text-sm text-muted">{gpName(trophy.month)}</p>
        </div>
        <dl className="rounded-lg bg-night/60 px-3 py-2 text-left">
          <dt className="text-xs text-muted">{result.label}</dt>
          <dd className="race text-2xl tabular-nums">{result.value}</dd>
        </dl>
      </div>
    </section>
  );
}
