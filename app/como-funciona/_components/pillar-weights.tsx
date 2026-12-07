"use client";

import { useScoreSettings } from "@/hooks/use-score-settings";
import { PILLARS, type ScoreSettings } from "@/lib/score";

/** Quanto cada pilar pesa na nota, com as regras que o gerente salvou. */
export function PillarWeights({ defaults }: { defaults: ScoreSettings }) {
  const { settings } = useScoreSettings(defaults);
  return (
    <ul className="grid grid-cols-3 gap-2">
      {PILLARS.map((pillar) => {
        const weight = pillar.stats.reduce((sum, stat) => sum + Math.max(0, settings.weights[stat] || 0), 0);
        return (
          <li key={pillar.key} className="chamfer-sm flex flex-col items-center gap-1 bg-surface-1 py-3">
            <span className="race text-2xl leading-none tabular-nums">{weight}%</span>
            <span className="text-xs text-muted">{pillar.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
