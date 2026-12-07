"use client";

import { useState } from "react";
import { Tower } from "@/components/tower";
import { formatMoneyShort, formatScore, pluralize } from "@/lib/format";
import type { Race, StandingRow } from "@/lib/standings";
import { RaceBoard } from "./race-board";

type GpBoardProps = {
  standings: Record<Race, StandingRow[]>;
};

const RACES: { id: Race; label: string; hint: string }[] = [
  { id: "score", label: "Nota", hint: "1 casa = 5 de nota" },
  { id: "cars", label: "Carros", hint: "1 casa = 1 carro" },
  { id: "accessories", label: "Acessórios", hint: "1 casa = R$ 1 mil" },
];

const RACE_COPY: Record<
  Race,
  {
    value: (value: number) => string;
    gap: (gap: number) => string;
    milestones: { square: number; tier: "bronze" | "silver" | "gold"; label: string }[];
  }
> = {
  score: {
    value: (value) => formatScore(value),
    gap: (gap) => `${formatScore(gap)} de nota atrás`,
    milestones: [
      { square: 14, tier: "bronze", label: "70" },
      { square: 16, tier: "silver", label: "80" },
      { square: 20, tier: "gold", label: "100" },
    ],
  },
  cars: {
    value: (value) => String(value),
    gap: (gap) => `${pluralize(gap, "carro", "carros")} atrás`,
    milestones: [
      { square: 10, tier: "bronze", label: "10" },
      { square: 15, tier: "silver", label: "15" },
      { square: 20, tier: "gold", label: "20" },
    ],
  },
  accessories: {
    value: formatMoneyShort,
    gap: (gap) => `${formatMoneyShort(gap)} atrás`,
    milestones: [
      { square: 10, tier: "bronze", label: "10" },
      { square: 15, tier: "silver", label: "15" },
      { square: 20, tier: "gold", label: "20" },
    ],
  },
};

/** As duas corridas do GP: o tabuleiro em cima, a classificação embaixo. */
export function GpBoard({ standings }: GpBoardProps) {
  const [race, setRace] = useState<Race>("score");
  const rows = standings[race];
  const copy = RACE_COPY[race];
  const leader = rows[0];
  const current = RACES.find((item) => item.id === race);

  return (
    <div className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-label="Corrida"
        className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-surface-1/85 p-1 backdrop-blur-md lg:max-w-md"
      >
        {RACES.map((item) => {
          const selected = item.id === race;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setRace(item.id)}
              className={`flex h-10 items-center justify-center rounded-full px-2 text-sm font-semibold transition-all ${
                selected
                  ? "bg-kerb-red text-on-red shadow-[0_4px_16px_rgba(232,32,42,0.35)]"
                  : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs font-medium text-muted">
        {race === "score"
          ? "Pódio e vitória saem da nota do mês. 1 casa = 5 de nota."
          : `${current?.hint}. Passou pelo hexágono, ganhou a insígnia.`}
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
        <div className="lg:col-span-7">
          <RaceBoard
            rows={rows}
            milestones={copy.milestones}
            caption={
              leader
                ? race === "score"
                  ? `${leader.seller.name} lidera o GP com nota ${copy.value(leader.value)}.`
                  : `${leader.seller.name} lidera em ${race === "cars" ? "carros" : "acessórios"} com ${copy.value(leader.value)}.`
                : "Tabuleiro do GP"
            }
          />
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-8 lg:col-span-5">
          <h2 className="race mt-2 text-xl lg:mt-0">Classificação</h2>
          <Tower rows={rows} formatValue={copy.value} formatGap={copy.gap} />
        </div>
      </div>
    </div>
  );
}
