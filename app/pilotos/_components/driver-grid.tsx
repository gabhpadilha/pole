"use client";

import { MiniCard } from "@/components/mini-card";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { type ScoreSettings, type SellerNumbers, cardScore } from "@/lib/score";

type Driver = { seller: Seller; position: number; numbers: SellerNumbers };

/** As cartas de todos, ordenadas pela nota com as regras que o gerente salvou. */
export function DriverGrid({ drivers, defaults }: { drivers: Driver[]; defaults: ScoreSettings }) {
  const { settings } = useScoreSettings(defaults);
  const sorted = drivers
    .map((driver) => ({ ...driver, score: cardScore(driver.numbers, settings).overall }))
    .sort((a, b) => b.score - a.score);

  return (
    <ol className="grid grid-cols-2 gap-3">
      {sorted.map((driver, index) => (
        <li key={driver.seller.id} className="flex flex-col gap-1.5">
          <MiniCard
            seller={driver.seller}
            numbers={driver.numbers}
            defaults={defaults}
            label={`#${index + 1}`}
            sublabel={`P${driver.position} no GP`}
            href={`/vendedores/${driver.seller.id}`}
          />
          <span className="truncate px-1 text-sm font-semibold">{driver.seller.name}</span>
        </li>
      ))}
    </ol>
  );
}
