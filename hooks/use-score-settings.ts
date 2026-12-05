"use client";

import { useMemo } from "react";
import { type ScoreSettings, parseSettings } from "@/lib/score";
import { SETTINGS_KEY } from "@/lib/storage-keys";
import { useLocalValue } from "./use-local-value";

/** As regras da nota que o gerente salvou, ou as padrão. */
export function useScoreSettings(defaults: ScoreSettings) {
  const raw = useLocalValue(SETTINGS_KEY);
  const settings = useMemo(() => parseSettings(raw, defaults), [raw, defaults]);
  return { settings, isCustom: raw !== null };
}
