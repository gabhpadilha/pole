"use client";

import { Lock } from "lucide-react";
import { CarArt } from "@/components/car-art";
import { ClassBadge } from "@/components/class-badge";
import { liveryFill } from "@/components/livery";
import { useLocalValue, writeLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { GARAGE, getCar } from "@/lib/garage";
import { type ScoreSettings, cardScore, displayScore } from "@/lib/score";
import { carKey } from "@/lib/storage-keys";

type GarageProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings };

/** A garagem: cada classe alcançada num GP destrava um carro, para sempre. */
export function Garage({ seller, history, defaults }: GarageProps) {
  const { settings } = useScoreSettings(defaults);
  const saved = useLocalValue(carKey(seller.id));
  const paint = liveryFill(seller.livery);

  // O melhor GP de cada um define até onde a garagem já abriu.
  const scored = history.map((card) => ({ ...card, score: displayScore(cardScore(card.numbers, settings).overall) }));
  const best = scored.reduce((top, card) => (card.score > top.score ? card : top), { month: "", score: 0 });
  const unlocked = GARAGE.filter((car) => best.score >= car.minScore);
  const selected = getCar(saved) && unlocked.some((car) => car.carClass === saved) ? getCar(saved) : unlocked.at(-1);
  const next = GARAGE.find((car) => best.score < car.minScore);

  return (
    <div className="flex flex-col gap-3">
      {selected && (
        <div className="chamfer relative flex flex-col gap-2 overflow-hidden bg-surface-1 p-4">
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/80 to-transparent" />
          <div className="relative flex items-center justify-between gap-2">
            <span className="flex flex-col">
              <span className="text-xs font-semibold text-muted">Correndo com</span>
              <span className="race text-xl leading-tight">{selected.name}</span>
            </span>
            <ClassBadge car={selected} />
          </div>
          <CarArt car={selected} paint={paint} className="relative w-full" />
          <p className="relative text-xs text-muted">Arte provisória: os carros de verdade vêm do Gemini.</p>
        </div>
      )}

      <p className="text-sm text-muted">
        A nota da carta vira a classe do carro. Bateu uma classe num GP, o carro dela fica na garagem para sempre.
        {best.month && (
          <>
            {" "}
            Melhor GP: <b className="text-ink">nota {best.score}</b> em {monthName(best.month).toLowerCase()}.
          </>
        )}
        {next && (
          <>
            {" "}
            Próximo carro: <b className="text-ink">{next.name}</b>, com nota {next.minScore}.
          </>
        )}
      </p>

      <ul className="grid grid-cols-2 gap-2">
        {GARAGE.map((car) => {
          const isUnlocked = unlocked.includes(car);
          const isSelected = selected?.carClass === car.carClass;
          return (
            <li key={car.carClass}>
              <button
                type="button"
                disabled={!isUnlocked}
                aria-pressed={isSelected}
                onClick={() => writeLocalValue(carKey(seller.id), car.carClass)}
                className={`chamfer-sm flex w-full flex-col gap-1 p-2.5 text-left ${
                  isSelected ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
                } disabled:cursor-default`}
              >
                <span className="flex items-center justify-between gap-1">
                  <ClassBadge car={car} size="sm" />
                  {!isUnlocked && <Lock className="size-4 text-muted" strokeWidth={1.5} aria-hidden />}
                </span>
                <CarArt car={car} paint={paint} locked={!isUnlocked} className="w-full" />
                <span className="text-sm leading-tight font-semibold">{car.name}</span>
                <span className="text-xs text-muted">
                  {isUnlocked ? (isSelected ? "Na pista" : "Escolher") : `Nota ${car.minScore} destrava`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
