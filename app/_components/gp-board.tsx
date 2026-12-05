"use client";

import { useState } from "react";
import { Circuit } from "@/components/circuit";
import { Tower } from "@/components/tower";
import { formatMoneyShort, pluralize } from "@/lib/format";
import type { Race, StandingRow } from "@/lib/standings";

type GpBoardProps = {
  standings: Record<Race, StandingRow[]>;
};

const RACES: { id: Race; label: string }[] = [
  { id: "cars", label: "Carros" },
  { id: "accessories", label: "Acessórios" },
];

const RACE_COPY: Record<
  Race,
  { legend: string; value: (value: number) => string; gap: (gap: number) => string }
> = {
  cars: {
    legend: "1 casa = 1 carro",
    value: (value) => String(value),
    gap: (gap) => `${pluralize(gap, "carro", "carros")} atrás`,
  },
  accessories: {
    legend: "1 casa = R$ 1 mil",
    value: formatMoneyShort,
    gap: (gap) => `${formatMoneyShort(gap)} atrás`,
  },
};

/** As duas corridas do GP: circuito em cima, torre de classificação embaixo. */
export function GpBoard({ standings }: GpBoardProps) {
  const [race, setRace] = useState<Race>("cars");
  const rows = standings[race];
  const copy = RACE_COPY[race];
  const leader = rows[0];

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Corrida" className="grid grid-cols-2 gap-2 px-1">
        {RACES.map((item) => {
          const selected = item.id === race;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setRace(item.id)}
              className={`h-11 -skew-x-10 rounded-sm border text-base font-semibold transition-colors ${
                selected
                  ? "border-kerb-red bg-kerb-red text-on-red"
                  : "border-line bg-transparent text-ink"
              }`}
            >
              <span className="inline-block skew-x-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <Circuit
        rows={rows}
        legend={copy.legend}
        caption={
          leader
            ? `${leader.seller.name} lidera a corrida de ${race === "cars" ? "carros" : "acessórios"} com ${copy.value(leader.value)}.`
            : "Circuito do GP"
        }
      />

      <Tower rows={rows} formatValue={copy.value} formatGap={copy.gap} />
    </div>
  );
}
