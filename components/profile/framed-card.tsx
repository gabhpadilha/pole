"use client";

import type { ReactNode } from "react";
import { CardFrame } from "@/components/card-frame";
import { CarCard } from "@/components/car-card";
import { useEconomy } from "@/hooks/use-economy";
import type { Seller } from "@/lib/data";
import { eventCarForFrame, eventCarFrame } from "@/lib/event-cars";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";
import { BASE_FRAME, getFrame } from "@/lib/skins";

type FramedCardProps = {
  seller: Seller;
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** A carta antiga, para quem ainda usa uma moldura avulsa. */
  children: ReactNode;
};

/**
 * A carta do perfil segue o carro ativo na Garagem (guardado no aparelho): carta e carro
 * são um par. Sem carro ativo, o par padrão (Largada + hatch). Moldura avulsa ativa
 * (épica e lendária provisórias): a carta antiga com a moldura.
 */
export function FramedCard({ seller, numbers, defaults, children }: FramedCardProps) {
  const { state } = useEconomy(seller.id);
  const car = eventCarForFrame(state.equipped);
  const loose = !car && state.equipped ? getFrame(state.equipped) : undefined;

  if (loose) {
    // A moldura invade 6 px para fora, para a carta manter a largura de sempre.
    return (
      <CardFrame frame={loose} className="-mx-1.5 -mt-1.5 mb-3">
        {children}
      </CardFrame>
    );
  }
  return (
    <CarCard
      seller={seller}
      numbers={numbers}
      defaults={defaults}
      frame={car ? eventCarFrame(car) : BASE_FRAME}
      carName={car?.name ?? "Hatch de largada"}
      car={car}
    />
  );
}
