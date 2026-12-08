"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FichasPill } from "@/components/fichas-pill";
import { type GarraGain, PackOpener } from "@/components/pack-opener";
import { useEconomy } from "@/hooks/use-economy";
import {
  FICHAS,
  GARRA_GOAL,
  type Mission,
  type Pack,
  type RevealItem,
  applyPack,
  garraStatus,
  isGarraPack,
  rollPack,
} from "@/lib/economy";
import type { Frame } from "@/lib/skins";
import { FichasRules } from "./fichas-rules";
import { GarraCard } from "./garra-card";
import { MissionList } from "./mission-list";
import { MyPacks, type SealedPack } from "./my-packs";
import { ShopEdition } from "./shop-edition";

type BoxViewProps = {
  sellerId: string;
  salesFichas: number;
  missions: Mission[];
  giftPacks: SealedPack[];
  edition: { name: string; endsLabel: string; frames: Frame[]; pack: Pack };
};

/** Pacotes da fila de abertura e o que saiu do pacote da vez. */
type Session = { queue: Pack[]; index: number; reveal: RevealItem[]; garra: GarraGain | null };

export function BoxView({ sellerId, salesFichas, missions, giftPacks, edition }: BoxViewProps) {
  const { state, save } = useEconomy(sellerId);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState(false);

  const missionFichas = missions.filter((mission) => mission.done).length * FICHAS.mission;
  const balance = salesFichas + missionFichas + state.refunds - state.spent;
  const garra = garraStatus(state);
  const sealed: SealedPack[] = [
    ...giftPacks.filter(({ pack }) => !state.opened.includes(pack.id)),
    ...garra.sealed.map((pack) => ({ pack, origin: "Garra cheia · 1 lendária" })),
  ];

  /** Sorteia, aplica e salva o pacote `index` da fila; mostra a cena. Falha ao salvar encerra a fila. */
  function openAt(queue: Pack[], index: number) {
    const pack = queue[index];
    if (pack.price > balance) return;
    const result = applyPack(state, pack, rollPack(pack));
    if (!save(result.state)) {
      setError(true);
      setSession(null);
      return;
    }
    setError(false);
    // Se este pacote completou a Garra, o Pacote Lendário entra no fim da fila.
    const fresh = garraStatus(result.state).sealed.filter((item) => !queue.some((queued) => queued.id === item.id));
    setSession({
      queue: fresh.length > 0 ? [...queue, ...fresh] : queue,
      index,
      reveal: result.reveal,
      garra: isGarraPack(pack) ? null : { after: result.state.garra, full: result.state.garra % GARRA_GOAL === 0 },
    });
  }

  const nextPack = session ? session.queue[session.index + 1] : undefined;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h1 className="race text-3xl leading-tight">Box</h1>
          <FichasPill value={balance} />
        </div>
        <Link href="/garagem#molduras" className="flex items-center gap-1 text-sm text-muted">
          Suas molduras ficam em <span className="text-ink underline underline-offset-2">Garagem → Molduras</span>
          <ChevronRight aria-hidden className="size-4 shrink-0" />
        </Link>
        <p className="text-sm text-muted tabular-nums">
          Vendas do GP {salesFichas} · Missões {missionFichas} · Repetidas {state.refunds}
          {state.spent > 0 && <> · Gastas −{state.spent}</>}
        </p>
      </header>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          Não deu para salvar no aparelho. Tente de novo.
        </p>
      )}

      <GarraCard current={garra.current} goal={garra.goal} />

      <MyPacks sealed={sealed} onOpen={(packs) => openAt(packs, 0)} />

      <ShopEdition
        name={edition.name}
        endsLabel={edition.endsLabel}
        frames={edition.frames}
        pack={edition.pack}
        balance={balance}
        onBuy={() => openAt([edition.pack], 0)}
      />

      <MissionList missions={missions} />

      <FichasRules />

      {session && (
        <PackOpener
          pack={session.queue[session.index]}
          reveal={session.reveal}
          garra={session.garra}
          remaining={session.queue.length - session.index - 1}
          nextIsGarra={nextPack !== undefined && isGarraPack(nextPack)}
          onNext={() => openAt(session.queue, session.index + 1)}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  );
}
