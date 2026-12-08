"use client";

import type { ReactNode } from "react";
import { CardFrame } from "@/components/card-frame";
import { useEconomy } from "@/hooks/use-economy";
import { getFrame } from "@/lib/skins";

/** A carta com a moldura que o piloto escolheu na Garagem (guardada no aparelho). */
export function FramedCard({ sellerId, children }: { sellerId: string; children: ReactNode }) {
  const { state } = useEconomy(sellerId);
  const frame = state.equipped ? getFrame(state.equipped) : undefined;
  // A moldura invade 6 px para fora, para a carta manter a largura de sempre.
  return (
    <CardFrame frame={frame} className="-mx-1.5 -mt-1.5 mb-3">
      {children}
    </CardFrame>
  );
}
