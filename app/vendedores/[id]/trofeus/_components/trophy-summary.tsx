import type { Trophy } from "@/lib/trophies";
import { TROPHY_CATEGORIES, type TrophyCategory, trophyCategory } from "@/lib/trophy-labels";
import { TrophyEmblem } from "./trophy-emblem";

/** Cabeçalho da sala: o total e quantos troféus de cada tipo (só os que o piloto tem). */
export function TrophySummary({ trophies, title }: { trophies: Trophy[]; title: string }) {
  const counts = new Map<TrophyCategory, number>();
  for (const trophy of trophies) counts.set(trophyCategory(trophy), (counts.get(trophyCategory(trophy)) ?? 0) + 1);
  const owned = TROPHY_CATEGORIES.filter((category) => counts.has(category.key));

  return (
    <section aria-labelledby="trophies-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Sala de troféus</p>
          <h1 id="trophies-title" className="race truncate text-2xl leading-tight">
            {title}
          </h1>
        </div>
        <p className="shrink-0 text-right">
          <span className="race block text-4xl leading-none tabular-nums">{trophies.length}</span>
          <span className="text-xs text-muted">{trophies.length === 1 ? "troféu" : "troféus"}</span>
        </p>
      </div>
      {owned.length > 0 && (
        <dl className="grid grid-cols-5 gap-x-1 gap-y-3">
          {owned.map((category) => (
            <div key={category.key} className="flex min-w-0 flex-col items-center gap-0.5 text-center">
              <TrophyEmblem category={category.key} position={2} className="mb-0.5 size-7" />
              <dt className="order-last text-xs leading-tight text-muted">{category.label}</dt>
              <dd className="race text-xl leading-none tabular-nums">{counts.get(category.key)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
