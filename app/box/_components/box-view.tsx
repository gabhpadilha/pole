"use client";

import { useState } from "react";
import { Check, Gift, Package } from "lucide-react";
import { FrameSwatch } from "@/components/card-frame";
import { RarityTag } from "@/components/rarity-tag";
import { useEconomy } from "@/hooks/use-economy";
import { FICHAS, ITEMS_PER_PACK, type Mission, type Pack, type RevealItem, applyPack, rollPack } from "@/lib/economy";
import { formatMoney } from "@/lib/format";
import { type Frame, RARITIES, RARITY_ORDER } from "@/lib/skins";
import { RevealDialog } from "./reveal-dialog";

type BoxViewProps = {
  sellerId: string;
  salesFichas: number;
  missions: Mission[];
  giftPacks: Pack[];
  edition: { name: string; endsLabel: string; frames: Frame[]; pack: Pack };
};

export function BoxView({ sellerId, salesFichas, missions, giftPacks, edition }: BoxViewProps) {
  const { state, save } = useEconomy(sellerId);
  const [reveal, setReveal] = useState<RevealItem[] | null>(null);
  const [error, setError] = useState(false);

  const missionFichas = missions.filter((mission) => mission.done).length * FICHAS.mission;
  const balance = salesFichas + missionFichas + state.refunds - state.spent;
  const gifts = giftPacks.filter((pack) => !state.opened.includes(pack.id));
  const missing = edition.pack.price - balance;

  function open(pack: Pack) {
    if (pack.price > balance) return;
    const result = applyPack(state, pack, rollPack(pack));
    if (!save(result.state)) {
      setError(true);
      return;
    }
    setError(false);
    setReveal(result.reveal);
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Box</h1>
        <div className="chamfer relative flex flex-col gap-1 overflow-hidden bg-surface-1 p-4">
          <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
          <span className="pt-1 text-sm font-medium text-muted">Suas fichas</span>
          <span className="flex items-baseline gap-2">
            <span className="race text-6xl leading-none tabular-nums" aria-live="polite">
              {balance}
            </span>
            <span className="text-base font-semibold text-muted">fichas</span>
          </span>
          <p className="text-sm text-muted tabular-nums">
            Vendas do GP {salesFichas} · Missões {missionFichas} · Repetidas {state.refunds}
            {state.spent > 0 && <> · Gastas −{state.spent}</>}
          </p>
        </div>
      </header>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          Não deu para salvar no aparelho. Tente de novo.
        </p>
      )}

      <section aria-labelledby="missions-title" className="flex flex-col gap-2">
        <h2 id="missions-title" className="race text-lg">
          Missões da semana
        </h2>
        <ul className="flex flex-col gap-2">
          {missions.map((mission) => (
            <MissionRow key={mission.id} mission={mission} />
          ))}
        </ul>
        <p className="text-sm text-muted">Novas missões na segunda.</p>
      </section>

      {gifts.length > 0 && (
        <section aria-labelledby="gifts-title" className="flex flex-col gap-2">
          <h2 id="gifts-title" className="race text-lg">
            Presentes
          </h2>
          <ul className="flex flex-col gap-2">
            {gifts.map((pack) => (
              <li key={pack.id} className="chamfer-sm flex items-center gap-3 bg-surface-1 p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-night">
                  <Gift className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{pack.name}</span>
                  <span className="text-sm text-muted">{pack.description}</span>
                </span>
                <button
                  type="button"
                  onClick={() => open(pack)}
                  className="h-11 shrink-0 rounded-xl bg-kerb-red px-5 text-sm font-bold text-on-red"
                >
                  Abrir
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="edition-title" className="chamfer relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <div className="flex flex-col pt-1">
          <span className="text-sm font-medium text-muted">Edição do mês · até {edition.endsLabel}</span>
          <h2 id="edition-title" className="race text-2xl leading-tight">
            {edition.name}
          </h2>
        </div>
        <ul className="grid grid-cols-4 gap-2">
          {edition.frames.map((frame) => (
            <li key={frame.id} className="flex flex-col items-center gap-1.5">
              <FrameSwatch frame={frame} size={56} />
              <RarityTag rarity={frame.rarity} />
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 rounded-xl bg-night/70 p-3">
          <Package className="size-6 shrink-0 text-kerb-red" strokeWidth={1.5} aria-hidden />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-semibold">{edition.pack.name}</span>
            <span className="text-sm text-muted">
              {ITEMS_PER_PACK} molduras · {edition.pack.price} fichas
            </span>
          </span>
        </div>
        <button
          type="button"
          disabled={missing > 0}
          onClick={() => open(edition.pack)}
          className="h-12 rounded-xl bg-kerb-red text-base font-bold text-on-red disabled:bg-surface-2 disabled:text-muted"
        >
          {missing > 0 ? `Faltam ${missing} fichas` : `Abrir por ${edition.pack.price}`}
        </button>
        <p className="text-sm text-muted">
          Chances: {RARITY_ORDER.map((rarity) => `${RARITIES[rarity].label} ${RARITIES[rarity].chance}%`).join(" · ")}
        </p>
        <p className="-mt-2 text-sm text-muted">
          Repetida vira fichas: {RARITY_ORDER.map((rarity) => RARITIES[rarity].refund).join(" / ")}.
        </p>
      </section>

      {reveal && <RevealDialog items={reveal} onClose={() => setReveal(null)} />}
    </div>
  );
}

function MissionRow({ mission }: { mission: Mission }) {
  const money = mission.kind === "accessories";
  const percent = Math.min(100, (mission.progress / mission.target) * 100);
  return (
    <li className="chamfer-sm flex flex-col gap-2 bg-surface-1 p-3">
      <div className="flex items-center gap-3">
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
            mission.done ? "bg-gain text-on-bright" : "border border-line"
          }`}
          aria-hidden
        >
          {mission.done && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span className={`min-w-0 flex-1 font-semibold ${mission.done ? "text-muted" : ""}`}>
          {mission.title}
          {mission.done && <span className="sr-only"> (cumprida)</span>}
        </span>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums ${
            mission.done ? "bg-gain/20 text-gain" : "bg-surface-2 text-ink"
          }`}
        >
          +{FICHAS.mission}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <span className={mission.done ? "bg-gain" : "bg-ink"} style={{ width: `${percent}%` }} />
        </span>
        <span className="text-xs text-muted tabular-nums">
          {money ? `${formatMoney(mission.progress)} / ${formatMoney(mission.target)}` : `${mission.progress}/${mission.target}`}
        </span>
      </div>
    </li>
  );
}
