"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FrameSwatch } from "@/components/card-frame";
import { RarityTag } from "@/components/rarity-tag";
import type { RevealItem } from "@/lib/economy";

/** Tela cheia que mostra, uma a uma, as molduras que saíram do pacote. */
export function RevealDialog({ items, onClose }: { items: RevealItem[]; onClose: () => void }) {
  const [shown, setShown] = useState(0);
  const done = shown >= items.length;
  const current = shown > 0 ? items[shown - 1] : undefined;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pacote aberto"
      className="floodlight fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-night px-4 py-6"
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-5">
        <h2 className="race text-2xl">{done ? "Tudo revelado" : "Seu pacote"}</h2>

        {!done && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            {current ? (
              <div key={current.frame.id + shown} className="flex flex-col items-center gap-3 motion-safe:animate-pop">
                <FrameSwatch frame={current.frame} size={170} />
                <ItemInfo item={current} />
              </div>
            ) : (
              <p className="max-w-64 text-center text-muted">{items.length} molduras esperando. Toque para revelar a primeira.</p>
            )}
          </div>
        )}

        {done && (
          <ul className="grid w-full grid-cols-3 gap-2">
            {items.map((item, index) => (
              <li key={index} className="flex flex-col items-center gap-2 rounded-xl bg-surface-1 px-1.5 py-3 text-center motion-safe:animate-pop">
                <FrameSwatch frame={item.frame} size={84} />
                <ItemInfo item={item} compact />
              </li>
            ))}
          </ul>
        )}

        {!done && (
          <div className="flex items-center gap-1.5" aria-hidden>
            {items.map((_, index) => (
              <span key={index} className={`size-2 rounded-full ${index < shown ? "bg-kerb-red" : "bg-line"}`} />
            ))}
          </div>
        )}

        <div className={`flex w-full flex-col gap-2 ${done ? "mt-auto" : ""}`}>
          {done ? (
            <>
              <Link
                href="/garagem#molduras"
                className="flex h-12 items-center justify-center rounded-xl bg-kerb-red text-base font-bold text-on-red"
              >
                Ver na Garagem
              </Link>
              <button type="button" onClick={onClose} className="h-12 rounded-xl bg-surface-2 text-base font-semibold">
                Fechar
              </button>
            </>
          ) : (
            <button
              type="button"
              autoFocus
              onClick={() => setShown(shown + 1)}
              className="h-12 rounded-xl bg-kerb-red text-base font-bold text-on-red"
            >
              {shown === 0 ? "Revelar" : "Revelar próxima"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ItemInfo({ item, compact = false }: { item: RevealItem; compact?: boolean }) {
  const { frame, duplicate, refund } = item;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className={`${compact ? "text-sm" : "text-xl"} leading-tight font-bold`}>{frame.name}</span>
      <RarityTag rarity={frame.rarity} />
      {frame.stamp && <span className="text-xs text-muted">{frame.stamp}</span>}
      <span className={`${compact ? "text-xs" : "text-sm"} font-semibold ${duplicate ? "text-muted" : "text-gain"}`}>
        {duplicate ? `Repetida · +${refund} fichas` : "Nova!"}
      </span>
    </div>
  );
}
