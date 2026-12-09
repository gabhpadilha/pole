"use client";

import { useState } from "react";
import { Gift } from "lucide-react";
import { PackCover, packArt } from "@/components/pack-cover";
import { type Pack, packPool } from "@/lib/economy";

/** Pacote lacrado, com a linha de baixo dizendo de onde veio. */
export type SealedPack = { id: string; pack: Pack; origin: string };

/** Quantos pacotes aparecem antes do "Mostrar todos": a lista não toma a tela. */
const VISIBLE_PACKS = 3;

/** Pacotes guardados (ainda lacrados), em linhas compactas: abrir um ou todos em sequência. Some quando não há nenhum. */
export function MyPacks({ sealed, onOpen }: { sealed: SealedPack[]; onOpen: (packs: SealedPack[]) => void }) {
  const [expanded, setExpanded] = useState(false);
  if (sealed.length === 0) return null;
  const shown = expanded ? sealed : sealed.slice(0, VISIBLE_PACKS);
  // Presente de raridade sem carro ainda (épica, lendária) espera lacrado.
  const openable = sealed.filter(({ pack }) => packPool(pack.rarity).length > 0);

  return (
    <section aria-labelledby="my-packs-title" className="chamfer flex flex-col gap-2 border border-kerb-red/40 bg-surface-1 p-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="my-packs-title" className="race flex items-center gap-2 text-base whitespace-nowrap">
          <Gift aria-hidden className="size-5 text-kerb-red" />
          Meus pacotes · {sealed.length}
        </h2>
        {openable.length > 1 && (
          <button
            type="button"
            onClick={() => onOpen(openable)}
            className="h-11 shrink-0 rounded-xl bg-kerb-red px-4 text-sm font-bold text-on-red"
          >
            Abrir todos
          </button>
        )}
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {shown.map((item) => {
          const { pack, origin } = item;
          return (
          <li key={item.id} className="flex items-center gap-3 py-2">
            <PackCover pack={pack} className="h-14 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-base leading-tight font-bold">{packArt(pack).title}</span>
              <span className="text-sm text-muted">{origin}</span>
            </span>
            {packPool(pack.rarity).length > 0 ? (
              <button
                type="button"
                onClick={() => onOpen([item])}
                className="h-11 shrink-0 rounded-xl bg-kerb-red px-5 text-sm font-bold text-on-red"
              >
                Abrir
              </button>
            ) : (
              <span className="flex h-11 shrink-0 items-center px-2 text-sm font-semibold text-muted">Em breve</span>
            )}
          </li>
          );
        })}
      </ul>
      {sealed.length > VISIBLE_PACKS && (
        <button type="button" onClick={() => setExpanded((value) => !value)} className="h-11 w-full text-sm font-semibold text-muted">
          {expanded ? "Mostrar menos" : `Mostrar todos (${sealed.length})`}
        </button>
      )}
    </section>
  );
}
