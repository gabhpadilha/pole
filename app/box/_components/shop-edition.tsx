import { Coins } from "lucide-react";
import { FrameSwatch } from "@/components/card-frame";
import { PackCover } from "@/components/pack-cover";
import { RarityTag } from "@/components/rarity-tag";
import { type Pack, ITEMS_PER_PACK } from "@/lib/economy";
import type { Frame } from "@/lib/skins";

type ShopEditionProps = {
  name: string;
  endsLabel: string;
  frames: Frame[];
  pack: Pack;
  balance: number;
  onBuy: () => void;
};

/** A vitrine do Box (no lugar do `shop-packs.tsx` do Cancha Club): a edição do mês e o pacote dela, com capa grande. */
export function ShopEdition({ name, endsLabel, frames, pack, balance, onBuy }: ShopEditionProps) {
  const missing = pack.price - balance;
  return (
    <section aria-labelledby="edition-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="edition-title" className="race text-lg">
          Pacotes do mês
        </h2>
        <p className="text-sm text-muted">
          {name} · até {endsLabel}. Raras, épicas e lendárias só saem da edição.
        </p>
      </div>
      <div className="chamfer relative flex flex-col gap-4 overflow-hidden border border-kerb-red/40 bg-gradient-to-b from-kerb-red/15 via-surface-1 to-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <ul className="grid grid-cols-4 gap-2 pt-2">
          {frames.map((frame) => (
            <li key={frame.id} className="flex flex-col items-center gap-1.5">
              <FrameSwatch frame={frame} size={56} />
              <RarityTag rarity={frame.rarity} />
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4">
          <PackCover pack={pack} className="w-[42%] max-w-44" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h3 className="race text-xl leading-tight break-words">{pack.name}</h3>
            <p className="text-sm text-muted">{ITEMS_PER_PACK} molduras sorteadas da edição. Repetida vira fichas.</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            disabled={missing > 0}
            onClick={onBuy}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-kerb-red text-base font-bold text-on-red disabled:bg-surface-2 disabled:text-muted"
          >
            {missing > 0 ? (
              `Faltam ${missing} fichas`
            ) : (
              <>
                <Coins aria-hidden className="size-5" /> Abrir por {pack.price}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
