"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Trophy } from "lucide-react";
import { CarArt } from "@/components/car-art";
import { liveryFill } from "@/components/livery";
import { TierBadge } from "@/components/tier-badge";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useGarage } from "@/hooks/use-garage";
import { useLocalValue, writeLocalValue } from "@/hooks/use-local-value";
import type { CardMonth } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { getTier } from "@/lib/garage";
import type { ScoreSettings } from "@/lib/score";
import { seenCarsKey } from "@/lib/storage-keys";

type ConquestModalProps = { seller: Seller; history: CardMonth[]; defaults: ScoreSettings };

function parseSeen(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/** "Parabéns": aparece quando há carro novo na garagem que o vendedor ainda não viu. */
export function ConquestModal({ seller, history, defaults }: ConquestModalProps) {
  const { statuses } = useGarage(seller.id, history, defaults);
  const seen = parseSeen(useLocalValue(seenCarsKey(seller.id)));
  const fresh = statuses.filter((status) => status.deliveredMonth && !seen.includes(status.car.id));
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const firstName = seller.name.split(" ")[0];
  const livery = useDriverLivery(seller.id, seller.livery);
  const paint = liveryFill(livery);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (fresh.length > 0 && dialog && !dialog.open) dialog.showModal();
  }, [fresh.length]);

  function handleClose() {
    writeLocalValue(seenCarsKey(seller.id), JSON.stringify([...seen, ...fresh.map((status) => status.car.id)]));
    dialogRef.current?.close();
  }

  if (fresh.length === 0) return null;

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleClose}
      aria-labelledby="conquest-title"
      className="m-auto w-[min(92vw,24rem)] bg-transparent p-0 text-ink backdrop:bg-night/80 backdrop:backdrop-blur-sm"
    >
      <div className="chamfer relative flex max-h-[85dvh] flex-col gap-3 overflow-y-auto bg-surface-1 p-5">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <Trophy className="size-8 text-gold" strokeWidth={1.5} aria-hidden />
        <h2 id="conquest-title" className="race text-2xl leading-tight">
          Parabéns, {firstName}!
        </h2>
        <p className="text-base text-muted">
          {fresh.length === 1 ? "Você bateu um objetivo e conquistou um carro novo:" : `Você bateu ${fresh.length} objetivos e conquistou carros novos:`}
        </p>
        <ul className="flex flex-col gap-2">
          {fresh.map(({ car }) => (
            <li key={car.id} className="chamfer-sm flex flex-col gap-1 bg-surface-2 p-3">
              <span className="flex items-center justify-between gap-2">
                <span className="race text-lg leading-tight">{car.name}</span>
                <TierBadge tier={getTier(car.tier)} size="sm" />
              </span>
              <CarArt car={car} paint={paint} className="w-full" />
              <span className="text-sm text-muted">Objetivo: {car.objective.text.charAt(0).toLowerCase() + car.objective.text.slice(1)}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            handleClose();
            router.push("/garagem");
          }}
          autoFocus
          className="h-11 -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red"
        >
          <span className="inline-block skew-x-10">Ver na garagem</span>
        </button>
      </div>
    </dialog>
  );
}
