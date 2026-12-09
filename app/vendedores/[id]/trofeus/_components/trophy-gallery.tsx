"use client";

import { useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { gpName } from "@/lib/format";
import type { Trophy } from "@/lib/trophies";
import { TROPHY_CATEGORIES, type TrophyCategory, trophyCategory, trophyId, trophyName, trophyResult } from "@/lib/trophy-labels";
import { TrophyEmblem } from "./trophy-emblem";

type Filter = "all" | TrophyCategory;

/** GPs abertos ao chegar (os mais novos); os outros abrem ao toque. */
const OPEN_MONTHS = 2;

/**
 * Galeria dos troféus no formato da Coleção do Cancha: filtros sem rolar para o lado, troféus
 * agrupados por GP (os 2 mais novos abertos), 3 por linha, e os detalhes no painel que abre ao toque.
 */
export function TrophyGallery({ trophies }: { trophies: Trophy[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [opened, setOpened] = useState<Trophy | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visible = filter === "all" ? trophies : trophies.filter((trophy) => trophyCategory(trophy) === filter);
  const byMonth = new Map<string, Trophy[]>();
  for (const trophy of visible) byMonth.set(trophy.month, [...(byMonth.get(trophy.month) ?? []), trophy]);
  const months = [...byMonth.keys()].sort().reverse();
  const order = new Map(TROPHY_CATEGORIES.map((category, index) => [category.key, index]));
  const isOpen = (month: string, index: number) => toggled[month] ?? (filter !== "all" || index < OPEN_MONTHS);

  const filters = [
    { key: "all" as const, label: "Todos", count: trophies.length },
    ...TROPHY_CATEGORIES.map((category) => ({
      key: category.key,
      label: category.title,
      count: trophies.filter((trophy) => trophyCategory(trophy) === category.key).length,
    })).filter((option) => option.count > 0),
  ];

  function show(trophy: Trophy) {
    setOpened(trophy);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
    setOpened(null);
  }

  return (
    <section aria-labelledby="gallery-title" className="chamfer flex flex-col gap-4 bg-surface-1 p-4">
      <h2 id="gallery-title" className="race text-lg">
        Galeria
      </h2>

      <div role="group" aria-label="Filtrar por troféu" className="flex flex-wrap gap-2">
        {filters.map((option) => {
          const isActive = option.key === filter;
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isActive}
              aria-label={option.key === "all" ? undefined : `${option.label}: ${option.count}`}
              onClick={() => setFilter(isActive ? "all" : option.key)}
              className={`flex h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors ${
                isActive ? "border-kerb-red bg-kerb-red text-on-red" : "border-line bg-night text-ink"
              }`}
            >
              {option.key === "all" ? option.label : <TrophyEmblem category={option.key} position={2} className="size-5" />}
              <span className={`tabular-nums ${isActive ? "text-on-red/75" : "text-muted"}`}>{option.count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {months.map((month, index) => {
          const items = [...(byMonth.get(month) ?? [])].sort(
            (a, b) => (order.get(trophyCategory(a)) ?? 0) - (order.get(trophyCategory(b)) ?? 0),
          );
          const open = isOpen(month, index);
          return (
            <div key={month} className="flex flex-col gap-2">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setToggled((current) => ({ ...current, [month]: !open }))}
                className="flex h-11 items-center gap-2 text-left"
              >
                <span className="race text-base">{gpName(month)}</span>
                <span className="text-sm text-muted tabular-nums">{items.length}</span>
                {!open && (
                  <span aria-hidden className="ml-1 flex min-w-0 items-center gap-1 overflow-hidden">
                    {items.map((trophy) => (
                      <TrophyEmblem key={trophyId(trophy)} category={trophyCategory(trophy)} position={trophy.position} className="size-5 shrink-0" />
                    ))}
                  </span>
                )}
                <ChevronDown
                  className={`ml-auto size-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
              {open && (
                <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5">
                  {items.map((trophy) => (
                    <li key={trophyId(trophy)}>
                      <button
                        type="button"
                        onClick={() => show(trophy)}
                        className="flex w-full flex-col items-center gap-1.5 transition-transform active:scale-[0.96]"
                      >
                        <span className="chamfer-sm flex aspect-square w-full items-center justify-center bg-night">
                          <TrophyEmblem category={trophyCategory(trophy)} position={trophy.position} month={trophy.month} art className="size-[86%]" />
                        </span>
                        <span className="w-full truncate text-center text-xs text-muted">{trophyName(trophy)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        onCancel={() => setOpened(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        aria-label={opened ? trophyName(opened) : undefined}
        className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-2xl bg-surface-1 p-0 text-ink backdrop:bg-night/85 backdrop:backdrop-blur-sm"
      >
        {opened && <TrophyDetails trophy={opened} onClose={close} />}
      </dialog>
    </section>
  );
}

function TrophyDetails({ trophy, onClose }: { trophy: Trophy; onClose: () => void }) {
  const result = trophyResult(trophy);
  return (
    <div className="flex flex-col items-center gap-4 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center">
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar"
        className="flex size-11 items-center justify-center self-end text-muted"
      >
        <X className="size-5" strokeWidth={1.5} aria-hidden />
      </button>
      <TrophyEmblem category={trophyCategory(trophy)} position={trophy.position} month={trophy.month} art className="-mt-6 h-52 w-40" />
      <div className="flex flex-col gap-1">
        <h3 className="race text-2xl leading-tight">{trophyName(trophy)}</h3>
        <p className="text-sm text-muted">{gpName(trophy.month)}</p>
      </div>
      <dl className="w-full rounded-lg bg-night/60 px-3 py-2 text-left">
        <dt className="text-xs text-muted">{result.label}</dt>
        <dd className="race text-2xl tabular-nums">{result.value}</dd>
      </dl>
    </div>
  );
}
