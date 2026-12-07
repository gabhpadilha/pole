import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { StandingRow } from "@/lib/standings";
import { liveryStyle } from "./livery";
import { PositionChip } from "./position-chip";

type TowerProps = {
  rows: StandingRow[];
  formatValue: (value: number) => string;
  formatGap: (gap: number) => string;
};

/** Torre de classificação no estilo F1 moderno: limpa, arejada e com badge na cor do piloto. */
export function Tower({ rows, formatValue, formatGap }: TowerProps) {
  return (
    <ol className="flex flex-col gap-2">
      {rows.map((row) => {
        const isLeader = row.position === 1;
        return (
          <li key={row.seller.id}>
            <Link
              href={`/vendedores/${row.seller.id}`}
              className={`relative flex min-h-15 items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-surface-2 ${
                isLeader
                  ? "bg-surface-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(232,32,42,0.35)]"
                  : "bg-surface-1"
              }`}
            >
              <PositionChip position={row.position} />
              <span
                style={liveryStyle(row.seller.livery)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums shadow-sm"
              >
                {row.seller.raceNumber}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold tracking-tight text-ink">
                  {row.seller.name}
                </span>
                <span className="block text-xs text-muted tabular-nums">
                  {isLeader ? "Na liderança" : formatGap(row.gapToLeader)}
                </span>
              </span>
              {row.gained > 0 && (
                <span className="flex items-center rounded-full bg-gain/12 px-2 py-0.5 text-xs font-semibold text-gain tabular-nums">
                  <ArrowUp className="size-3" strokeWidth={2.25} aria-hidden />
                  {row.gained}
                  <span className="sr-only"> posição ganha hoje</span>
                </span>
              )}
              <span className="shrink-0 text-right text-lg font-extrabold tracking-tight text-ink tabular-nums">
                {formatValue(row.value)}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
