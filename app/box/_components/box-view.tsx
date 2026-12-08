"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FichasPill } from "@/components/fichas-pill";
import { PackOpener } from "@/components/pack-opener";
import type { CardOwner } from "@/components/pack-stage";
import { useEconomy } from "@/hooks/use-economy";
import { FICHAS, type Mission, type Pack, type RevealItem, applyPack, rollPack } from "@/lib/economy";
import { FichasRules } from "./fichas-rules";
import { MissionList } from "./mission-list";
import { MyPacks, type SealedPack } from "./my-packs";
import { ShopPacks } from "./shop-packs";

type BoxViewProps = {
  sellerId: string;
  /** Para a carta aparecer inteira na abertura do pacote. */
  owner: CardOwner;
  /** Fichas das vendas de todos os GPs (não vencem). */
  salesFichas: number;
  missions: Mission[];
  giftPacks: SealedPack[];
};

/** Pacotes da fila de abertura e o carro que saiu do pacote da vez. */
type Session = { queue: Pack[]; index: number; reveal: RevealItem };

export function BoxView({ sellerId, owner, salesFichas, missions, giftPacks }: BoxViewProps) {
  const { state, save } = useEconomy(sellerId);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState(false);

  const missionFichas = missions.filter((mission) => mission.done).length * FICHAS.mission;
  const balance = salesFichas + missionFichas + state.refunds - state.spent;
  const sealed = giftPacks.filter(({ pack }) => !state.opened.includes(pack.id));

  /** Sorteia, aplica e salva o pacote `index` da fila; mostra a cena. Falha ao salvar encerra a fila. */
  function openAt(queue: Pack[], index: number) {
    const pack = queue[index];
    if (pack.price > balance) return;
    const frame = rollPack(pack, state);
    if (!frame) return;
    const result = applyPack(state, pack, frame);
    if (!save(result.state)) {
      setError(true);
      setSession(null);
      return;
    }
    setError(false);
    setSession({ queue, index, reveal: result.reveal });
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h1 className="race text-3xl leading-tight">Box</h1>
          <FichasPill value={balance} />
        </div>
        <Link href="/garagem" className="flex items-center gap-1 text-sm text-muted">
          Seus carros ficam na <span className="text-ink underline underline-offset-2">Garagem</span>
          <ChevronRight aria-hidden className="size-4 shrink-0" />
        </Link>
        <p className="text-sm text-muted tabular-nums">
          Vendas {salesFichas} · Missões {missionFichas} · Repetidas {state.refunds}
          {state.spent > 0 && <> · Gastas −{state.spent}</>}
        </p>
      </header>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          Não deu para salvar no aparelho. Tente de novo.
        </p>
      )}

      <MyPacks sealed={sealed} onOpen={(packs) => openAt(packs, 0)} />

      <ShopPacks state={state} balance={balance} onBuy={(pack) => openAt([pack], 0)} />

      <MissionList missions={missions} />

      <FichasRules />

      {session && (
        <PackOpener
          pack={session.queue[session.index]}
          reveal={session.reveal}
          owner={owner}
          remaining={session.queue.length - session.index - 1}
          onNext={() => openAt(session.queue, session.index + 1)}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  );
}
