"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { type ScoreSettings, type SellerNumbers, cardScore, displayScore } from "@/lib/score";

type ScoreboardView = "cars" | "accessories" | "score";

export type ScoreboardRow = { seller: Seller; position: number; value: string };

type ScoreboardProps = {
  cars: ScoreboardRow[];
  accessories: ScoreboardRow[];
  /** Números da carta de cada vendedor: a nota sai das regras salvas, no aparelho. */
  cards: { seller: Seller; numbers: SellerNumbers }[];
  defaults: ScoreSettings;
  /** Ex.: "GP de Dezembro". */
  currentGpName: string;
  /** Ex.: "GP de Novembro". */
  cardGpName: string;
  meId?: string;
};

const VIEWS: { key: ScoreboardView; label: string }[] = [
  { key: "cars", label: "Carros" },
  { key: "accessories", label: "Acessórios" },
  { key: "score", label: "Nota" },
];

/** Quantas linhas aparecem antes do "Ver todos". */
const PREVIEW_ROWS = 5;

/**
 * Placar da Início, como o do Cancha Club: um cartão só com a troca
 * Carros | Acessórios | Nota no topo.
 */
export function Scoreboard({ cars, accessories, cards, defaults, currentGpName, cardGpName, meId }: ScoreboardProps) {
  const [view, setView] = useState<ScoreboardView>("cars");
  const [isExpanded, setIsExpanded] = useState(false);
  const { settings } = useScoreSettings(defaults);

  const scoreRows: ScoreboardRow[] = cards
    .map(({ seller, numbers }) => ({ seller, score: displayScore(cardScore(numbers, settings).overall) }))
    .sort((a, b) => b.score - a.score)
    .map(({ seller, score }, index) => ({ seller, position: index + 1, value: `nota ${score}` }));

  const rows = view === "cars" ? cars : view === "accessories" ? accessories : scoreRows;
  const caption =
    view === "score" ? `nota da carta no ${cardGpName}` : `corrida de ${view === "cars" ? "carros" : "acessórios"}, ${currentGpName}`;
  const visible = isExpanded ? rows : rows.slice(0, PREVIEW_ROWS);

  return (
    <section aria-labelledby="scoreboard-title" className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="scoreboard-title" className="race text-lg uppercase">
          Placar
        </h2>
        <div role="tablist" aria-label="O que o placar mostra" className="flex gap-0.5 rounded-full bg-night p-1">
          {VIEWS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={view === item.key}
              onClick={() => setView(item.key)}
              className={`h-11 rounded-full px-3 text-sm font-semibold transition-colors ${
                view === item.key ? "bg-kerb-red text-on-red" : "text-muted"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-1 text-xs text-muted">{caption}</p>

      <ol role="tabpanel" className="flex flex-col gap-1.5">
        {visible.map((row) => {
          const isMe = row.seller.id === meId;
          return (
            <li key={row.seller.id}>
              <Link
                href={`/vendedores/${row.seller.id}`}
                className={`chamfer-sm flex h-12 items-center gap-3 px-3 ${isMe ? "bg-surface-2" : "bg-night/60"}`}
              >
                <PositionChip position={row.position} />
                <span className="min-w-0 flex-1 truncate font-semibold">
                  {row.seller.name}
                  {isMe && <span className="ml-1.5 text-xs font-bold text-gold uppercase">você</span>}
                </span>
                <span className="text-sm text-muted tabular-nums">{row.value}</span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between">
        {rows.length > PREVIEW_ROWS ? (
          <button
            type="button"
            onClick={() => setIsExpanded((value) => !value)}
            className="h-11 text-sm font-semibold text-muted"
          >
            {isExpanded ? "Mostrar menos" : `Ver todos (${rows.length})`}
          </button>
        ) : (
          <span />
        )}
        <Link href={view === "score" ? "/pilotos" : "/gp"} className="flex h-11 items-center gap-0.5 text-sm font-semibold">
          {view === "score" ? "Pilotos" : "Corrida"}
          <ChevronRight className="size-4" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
