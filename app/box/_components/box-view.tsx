"use client";

import { useState } from "react";
import { liveryFill } from "@/components/livery";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FichasPill } from "@/components/fichas-pill";
import { type SlipstreamGain, PackOpener } from "@/components/pack-opener";
import { useEconomy } from "@/hooks/use-economy";
import {
  FICHAS,
  SLIPSTREAM_GOAL,
  type Mission,
  type Pack,
  type RevealItem,
  applyPack,
  slipstreamStatus,
  isSlipstreamPack,
  rollPack,
} from "@/lib/economy";
import type { Frame } from "@/lib/skins";
import { FichasRules } from "./fichas-rules";
import { SlipstreamCard } from "./slipstream-card";
import { MissionList } from "./mission-list";
import { MyPacks, type SealedPack } from "./my-packs";
import { ShopEdition } from "./shop-edition";

type BoxViewProps = {
  sellerId: string;
  /** Cor do piloto no cadastro (1 a 20); a salva no aparelho vence. */
  livery: number;
  salesFichas: number;
  missions: Mission[];
  giftPacks: SealedPack[];
  edition: { name: string; endsLabel: string; frames: Frame[]; pack: Pack };
};

/** Pacotes da fila de abertura e o que saiu do pacote da vez. */
type Session = { queue: Pack[]; index: number; reveal: RevealItem[]; slipstream: SlipstreamGain | null };

export function BoxView({ sellerId, livery, salesFichas, missions, giftPacks, edition }: BoxViewProps) {
  const { state, save } = useEconomy(sellerId);
  const paint = liveryFill(useDriverLivery(sellerId, livery));
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState(false);

  const missionFichas = missions.filter((mission) => mission.done).length * FICHAS.mission;
  const balance = salesFichas + missionFichas + state.refunds - state.spent;
  const slipstream = slipstreamStatus(state);
  const sealed: SealedPack[] = [
    ...giftPacks.filter(({ pack }) => !state.opened.includes(pack.id)),
    ...slipstream.sealed.map((pack) => ({ pack, origin: "Vácuo completo · 1 lendária" })),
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
    // Se este pacote completou o Vácuo, o Pacote Lendário entra no fim da fila.
    const fresh = slipstreamStatus(result.state).sealed.filter((item) => !queue.some((queued) => queued.id === item.id));
    setSession({
      queue: fresh.length > 0 ? [...queue, ...fresh] : queue,
      index,
      reveal: result.reveal,
      slipstream: isSlipstreamPack(pack) ? null : { after: result.state.slipstream, full: result.state.slipstream % SLIPSTREAM_GOAL === 0 },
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

      <SlipstreamCard current={slipstream.current} goal={slipstream.goal} />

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
          slipstream={session.slipstream}
          remaining={session.queue.length - session.index - 1}
          nextIsSlipstream={nextPack !== undefined && isSlipstreamPack(nextPack)}
          paint={paint}
          onNext={() => openAt(session.queue, session.index + 1)}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  );
}
