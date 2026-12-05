import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { StandingRow } from "@/lib/standings";
import { liveryClass } from "./livery";
import { PositionChip } from "./position-chip";

type TowerProps = {
  rows: StandingRow[];
  formatValue: (value: number) => string;
  formatGap: (gap: number) => string;
};

/** Torre de classificação, como a de uma transmissão de corrida. */
export function Tower({ rows, formatValue, formatGap }: TowerProps) {
  return (
    <ol className="overflow-hidden border-y border-line">
      {rows.map((row) => {
        const isLeader = row.position === 1;
        return (
          <li key={row.seller.id} className="relative border-b border-line last:border-b-0">
            <Link
              href={`/vendedores/${row.seller.id}`}
              className={`flex min-h-14 items-center gap-3 px-1 py-2 active:bg-surface-2 ${
                isLeader ? "bg-surface-1 pb-3" : ""
              }`}
            >
              <PositionChip position={row.position} />
              <span
                className={`race flex h-7 w-9 shrink-0 items-center justify-center rounded-full text-sm leading-none ${liveryClass(
                  row.seller.livery,
                )}`}
              >
                {row.seller.raceNumber}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold">{row.seller.name}</span>
                <span className="block text-xs font-medium text-muted tabular-nums">
                  {isLeader ? "Líder" : formatGap(row.gapToLeader)}
                </span>
              </span>
              {row.gained > 0 && (
                <span className="flex items-center text-xs font-semibold text-gain tabular-nums">
                  <ArrowUp className="size-3.5" strokeWidth={2} aria-hidden />
                  {row.gained}
                  <span className="sr-only"> posição ganha hoje</span>
                </span>
              )}
              <span className="race w-20 shrink-0 text-right text-lg leading-none tabular-nums">
                {formatValue(row.value)}
              </span>
            </Link>
            {isLeader && <span aria-hidden className="zebra absolute inset-x-0 bottom-0 h-1.5" />}
          </li>
        );
      })}
    </ol>
  );
}
