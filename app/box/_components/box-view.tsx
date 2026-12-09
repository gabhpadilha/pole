"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FichasPill } from "@/components/fichas-pill";
import { PackOpener } from "@/components/pack-opener";
import type { CardOwner } from "@/components/pack-stage";
import type { EconomyState, Pack, RevealItem, SalesFichasRule } from "@/lib/economy";
import { type OpenRequest, openPack, refreshBox } from "../_actions/economy";
import { FichasRules } from "./fichas-rules";
import { MyPacks, type SealedPack } from "./my-packs";
import { ShopPacks } from "./shop-packs";

type BoxViewProps = {
  /** Para a carta aparecer inteira na abertura do pacote. */
  owner: CardOwner;
  state: EconomyState;
  balance: number;
  /** Fichas das vendas dos GPs encerrados (não vencem). */
  salesFichas: number;
  missionFichas: number;
  bonusFichas: number;
  /** Só do chefe de equipe: as fichas vêm da equipe, sem vendas nem missões. */
  teamFichas?: number;
  /** As fichas do GP aberto: entram quando o gerente encerrar o GP. */
  pendingFichas: number;
  giftPacks: SealedPack[];
  /** As fichas de cada venda no GP atual (regra do gerente). */
  salesRule: SalesFichasRule;
};

/** Um item da fila de abertura: o pacote (para a cena) e o pedido ao banco. */
type QueueItem = { pack: Pack; request: OpenRequest };

/** Pacotes da fila de abertura e o carro que saiu do pacote da vez. */
type Session = { queue: QueueItem[]; index: number; reveal: RevealItem };

export function BoxView({ owner, state, balance, salesFichas, missionFichas, bonusFichas, teamFichas, pendingFichas, giftPacks, salesRule }: BoxViewProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  /** Abre no banco o pacote `index` da fila e mostra a cena. Erro encerra a fila. */
  function openAt(queue: QueueItem[], index: number) {
    const item = queue[index];
    if (!item || isPending) return;
    startTransition(async () => {
      const result = await openPack(item.request);
      if (!result.ok) {
        setError(result.message);
        setSession(null);
        await refreshBox();
        return;
      }
      setError("");
      setSession({ queue, index, reveal: result.reveal });
    });
  }

  function close() {
    setSession(null);
    startTransition(() => refreshBox());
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
          {teamFichas === undefined ? (
            <>
              Vendas {salesFichas} · Missões {missionFichas}
            </>
          ) : (
            <>Equipe {teamFichas}</>
          )}{" "}
          · Repetidas {state.refunds}
          {bonusFichas > 0 && <> · Bônus {bonusFichas}</>}
          {state.spent > 0 && <> · Gastas −{state.spent}</>}
        </p>
        {pendingFichas > 0 && (
          <p className="text-sm text-muted tabular-nums">
            <span className="font-semibold text-gold">+{pendingFichas}</span> a receber quando o GP for encerrado
          </p>
        )}
      </header>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      <MyPacks
        sealed={giftPacks}
        onOpen={(items) => openAt(items.map(({ pack, id }) => ({ pack, request: { kind: "gift", id } })), 0)}
      />

      <ShopPacks
        state={state}
        balance={balance}
        onBuy={(pack) => openAt([{ pack, request: { kind: "shop", rarity: pack.rarity } }], 0)}
      />

      <FichasRules isChief={teamFichas !== undefined} sales={salesRule} />

      {session && (
        <PackOpener
          pack={session.queue[session.index].pack}
          reveal={session.reveal}
          owner={owner}
          remaining={session.queue.length - session.index - 1}
          onNext={() => openAt(session.queue, session.index + 1)}
          onClose={close}
        />
      )}
    </div>
  );
}
