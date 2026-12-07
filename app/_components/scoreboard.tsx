"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import type { Seller } from "@/lib/data";

type ScoreboardView = "score" | "cars" | "accessories";

export type ScoreboardRow = { seller: Seller; position: number; value: string };

type ScoreboardProps = {
  /** A corrida do GP: nota do mês, até hoje. */
  score: ScoreboardRow[];
  cars: ScoreboardRow[];
  accessories: ScoreboardRow[];
  /** Ex.: "GP de Dezembro". */
  currentGpName: string;
  meId?: string;
};

const VIEWS: { key: ScoreboardView; label: string }[] = [
  { key: "score", label: "Nota" },
  { key: "cars", label: "Carros" },
  { key: "accessories", label: "Acessórios" },
];

const CAPTIONS: Record<ScoreboardView, (gp: string) => string> = {
  score: (gp) => `Nota do mês no ${gp}. É ela que vale o pódio.`,
  cars: (gp) => `Carros vendidos no ${gp}.`,
  accessories: (gp) => `Acessórios vendidos no ${gp}.`,
};

/** Quantas linhas aparecem antes do "Ver todos". */
const PREVIEW_ROWS = 5;

/**
 * Placar da Início, como o do Cancha Club: um cartão só com a troca
 * Nota | Carros | Acessórios no topo. Tudo do GP em andamento.
 */
export function Scoreboard({ score, cars, accessories, currentGpName, meId }: ScoreboardProps) {
  const [view, setView] = useState<ScoreboardView>("score");
  const [isExpanded, setIsExpanded] = useState(false);

  const rows = view === "score" ? score : view === "cars" ? cars : accessories;
  const caption = CAPTIONS[view](currentGpName);
  const visible = isExpanded ? rows : rows.slice(0, PREVIEW_ROWS);

  return (
    <section aria-labelledby="scoreboard-title" className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
      <h2 id="scoreboard-title" className="race text-lg uppercase">
        Placar
      </h2>
      <div
        role="tablist"
        aria-label="O que o placar mostra"
        className="grid grid-cols-3 gap-1 rounded-full border border-white/8 bg-night/80 p-1"
      >
        {VIEWS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={view === item.key}
            onClick={() => setView(item.key)}
            className={`h-9 rounded-full px-2 text-sm font-semibold transition-all ${
              view === item.key ? "bg-ink text-night shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">{caption}</p>

      <ol role="tabpanel" className="flex flex-col gap-1.5">
        {visible.map((row) => {
          const isMe = row.seller.id === meId;
          return (
            <li key={row.seller.id}>
              <Link
                href={`/vendedores/${row.seller.id}`}
                className={`flex h-13 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-surface-2 ${
                  isMe
                    ? "bg-surface-2 shadow-[inset_3px_0_0_var(--color-kerb-red),inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                    : "bg-night/55"
                }`}
              >
                <PositionChip position={row.position} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                  {row.seller.name}
                  {isMe && <span className="ml-1.5 text-[11px] font-bold text-gold uppercase">você</span>}
                </span>
                <span className="text-sm font-bold text-ink tabular-nums">{row.value}</span>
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
        <Link href="/gp" className="flex h-11 items-center gap-0.5 text-sm font-semibold">
          Corrida
          <ChevronRight className="size-4" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
