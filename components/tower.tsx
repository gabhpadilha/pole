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

/** Torre de classificação: uma placa por piloto, como num jogo de corrida. */
export function Tower({ rows, formatValue, formatGap }: TowerProps) {
  return (
    <ol className="flex flex-col gap-1.5">
      {rows.map((row) => {
        const isLeader = row.position === 1;
        return (
          <li key={row.seller.id}>
            <Link
              href={`/vendedores/${row.seller.id}`}
              className={`chamfer-sm relative flex min-h-14 items-center gap-3 overflow-hidden py-2 pr-3 pl-0 active:brightness-125 ${
                isLeader ? "bg-surface-2" : "bg-surface-1"
              }`}
            >
              <span aria-hidden style={liveryStyle(row.seller.livery)} className="h-14 w-1.5 shrink-0" />
              <PositionChip position={row.position} />
              <span className="race w-8 shrink-0 text-center text-base leading-none">
                {row.seller.raceNumber}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold">{row.seller.name}</span>
                <span className="block text-xs font-medium text-muted tabular-nums">
                  {isLeader ? "Na liderança" : formatGap(row.gapToLeader)}
                </span>
              </span>
              {row.gained > 0 && (
                <span className="flex items-center text-xs font-semibold text-gain tabular-nums">
                  <ArrowUp className="size-3.5" strokeWidth={2} aria-hidden />
                  {row.gained}
                  <span className="sr-only"> posição ganha hoje</span>
                </span>
              )}
              <span className="race w-20 shrink-0 text-right text-xl leading-none tabular-nums">
                {formatValue(row.value)}
              </span>
              {isLeader && <span aria-hidden className="zebra absolute inset-x-0 bottom-0 h-1" />}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
