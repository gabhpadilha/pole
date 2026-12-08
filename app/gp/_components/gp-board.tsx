import { Tower } from "@/components/tower";
import { formatScore } from "@/lib/format";
import type { StandingRow } from "@/lib/standings";
import { RaceBoard } from "./race-board";

/** Casas do tabuleiro que dão insígnia: nota 70 (meta), 80 (Elite) e 100 (recorde). */
const MILESTONES = [
  { square: 14, tier: "bronze" as const, label: "70" },
  { square: 16, tier: "silver" as const, label: "80" },
  { square: 20, tier: "gold" as const, label: "100" },
];

/** A corrida do GP, pela nota do mês: o tabuleiro em cima, a classificação embaixo. */
export function GpBoard({ rows, meId }: { rows: StandingRow[]; meId?: string }) {
  const leader = rows[0];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
      <div className="lg:col-span-7">
        <RaceBoard
          rows={rows}
          milestones={MILESTONES}
          meId={meId}
          caption={leader ? `${leader.seller.name} lidera o GP com nota ${formatScore(leader.value)}.` : "Tabuleiro do GP"}
        />
      </div>

      <section aria-labelledby="standings-title" className="flex flex-col gap-3 lg:sticky lg:top-8 lg:col-span-5">
        <h2 id="standings-title" className="race mt-2 text-xl lg:mt-0">
          Classificação
        </h2>
        <Tower rows={rows} formatValue={formatScore} formatGap={(gap) => `${formatScore(gap)} atrás`} />
      </section>
    </div>
  );
}
