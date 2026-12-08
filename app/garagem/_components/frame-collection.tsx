"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { FrameSwatch } from "@/components/card-frame";
import { RarityTag } from "@/components/rarity-tag";
import { useEconomy } from "@/hooks/use-economy";
import { type Frame, getFrame } from "@/lib/skins";

type Props = { sellerId: string; commons: Frame[]; currentEdition: Frame[] };

/** As molduras que o piloto tem. Tocar numa coloca na carta. */
export function FrameCollection({ sellerId, commons, currentEdition }: Props) {
  const { state, save } = useEconomy(sellerId);
  const [error, setError] = useState(false);

  const owned = Object.keys(state.collection)
    .filter((id) => state.collection[id] > 0)
    .map(getFrame)
    .filter((frame): frame is Frame => Boolean(frame));
  const ownedIds = new Set(owned.map((frame) => frame.id));
  const total = commons.length + currentEdition.length;

  const ownedCommons = owned.filter((frame) => !frame.stamp);
  const stamps = new Map<string, Frame[]>();
  for (const frame of currentEdition) if (frame.stamp) stamps.set(frame.stamp, []);
  for (const frame of owned) if (frame.stamp) stamps.set(frame.stamp, [...(stamps.get(frame.stamp) ?? []), frame]);

  function equip(id: string | null) {
    setError(!save({ ...state, equipped: id }));
  }

  return (
    <section id="molduras" aria-labelledby="frames-title" className="flex scroll-mt-4 flex-col gap-4">
      <header className="flex items-baseline justify-between gap-3">
        <h2 id="frames-title" className="race text-2xl leading-tight">
          Molduras
        </h2>
        <span className="text-sm text-muted tabular-nums">
          {owned.length} de {total}
        </span>
      </header>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          Não deu para salvar no aparelho. Tente de novo.
        </p>
      )}

      {owned.length === 0 ? (
        <Link href="/box" className="chamfer flex flex-col gap-1 bg-surface-1 p-4">
          <span className="font-semibold">Abra o pacote de boas-vindas no Box</span>
          <span className="text-sm text-muted">Suas molduras aparecem aqui e vão na carta.</span>
        </Link>
      ) : (
        <>
          <button
            type="button"
            aria-pressed={state.equipped === null}
            onClick={() => equip(null)}
            className={`chamfer-sm flex h-11 items-center justify-between px-4 text-sm font-semibold ${
              state.equipped === null ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
            }`}
          >
            Sem moldura
            {state.equipped === null && <span className="text-kerb-red">Na carta</span>}
          </button>

          {ownedCommons.length > 0 && (
            <Group title="Comuns">
              {ownedCommons.map((frame) => (
                <Tile key={frame.id} frame={frame} equipped={state.equipped === frame.id} onChoose={() => equip(frame.id)} />
              ))}
            </Group>
          )}
        </>
      )}

      {[...stamps.entries()].map(([stamp, frames]) => (
        <Group key={stamp} title={stamp}>
          {frames.map((frame) => (
            <Tile key={frame.id} frame={frame} equipped={state.equipped === frame.id} onChoose={() => equip(frame.id)} />
          ))}
          {currentEdition
            .filter((frame) => frame.stamp === stamp && !ownedIds.has(frame.id))
            .map((frame) => (
              <li key={frame.id} className="chamfer-sm flex flex-col items-center gap-1.5 bg-surface-1/60 p-2.5 text-center">
                <span className="opacity-30 grayscale">
                  <FrameSwatch frame={frame} size={64} />
                </span>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Lock className="size-3.5" strokeWidth={2} aria-hidden />
                  Sai no Box
                </span>
              </li>
            ))}
        </Group>
      ))}
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      <ul className="grid grid-cols-3 gap-2">{children}</ul>
    </div>
  );
}

function Tile({ frame, equipped, onChoose }: { frame: Frame; equipped: boolean; onChoose: () => void }) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={equipped}
        onClick={onChoose}
        className={`chamfer-sm flex h-full w-full flex-col items-center gap-1.5 p-2.5 text-center ${
          equipped ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
        }`}
      >
        <FrameSwatch frame={frame} size={64} />
        <span className="text-xs leading-tight font-semibold">{frame.name}</span>
        {equipped ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-kerb-red">
            <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
            Na carta
          </span>
        ) : (
          <RarityTag rarity={frame.rarity} />
        )}
      </button>
    </li>
  );
}
