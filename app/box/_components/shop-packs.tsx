import { Check, Coins } from "lucide-react";
import { PackCover } from "@/components/pack-cover";
import { type EconomyState, type Pack, missingFrames, packPool, rarityPack } from "@/lib/economy";
import { LATEST_EVENT, eventCarForFrame } from "@/lib/event-cars";
import { RARITY_ORDER } from "@/lib/skins";

type ShopPacksProps = {
  state: EconomyState;
  balance: number;
  onBuy: (pack: Pack) => void;
};

/**
 * A loja do Box: um pacote por raridade. Cada um traz 1 carro (com a carta) daquela raridade que o piloto ainda não
 * tem. Sem carro na raridade ainda, "Em breve"; com todos na garagem, "Completo".
 */
export function ShopPacks({ state, balance, onBuy }: ShopPacksProps) {
  return (
    <section aria-labelledby="shop-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="shop-title" className="race text-lg">
          Pacotes
        </h2>
        <p className="text-sm text-muted">Sempre vem um carro que você ainda não tem.</p>
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {RARITY_ORDER.map((rarity) => {
          const pack = rarityPack(rarity);
          const pool = packPool(rarity);
          const missing = missingFrames(state, rarity);
          const owned = pool.length - missing.length;
          const soon = pool.length === 0;
          const complete = !soon && missing.length === 0;
          const isNew = missing.some((frame) => eventCarForFrame(frame.id)?.event === LATEST_EVENT);
          const short = pack.price - balance;
          return (
            <li key={rarity} className="chamfer relative flex flex-col items-center gap-2 border border-line bg-surface-1 p-3">
              {isNew && (
                <span className="absolute top-2 right-2 z-10 rounded-full bg-kerb-red px-2 py-0.5 text-xs font-bold text-on-red">
                  Novo
                </span>
              )}
              <PackCover pack={pack} className={`w-[78%] ${soon ? "opacity-40 grayscale" : ""}`} />
              <div className="flex flex-col items-center gap-0.5 text-center">
                <h3 className="race text-sm leading-tight whitespace-nowrap">{pack.name}</h3>
                <p className="text-xs text-muted tabular-nums">
                  {soon ? "Carros a caminho" : isNew ? `${LATEST_EVENT} · ${owned} de ${pool.length}` : `${owned} de ${pool.length} na garagem`}
                </p>
              </div>
              {soon ? (
                <span className="flex h-11 w-full items-center justify-center rounded-xl bg-surface-2 text-sm font-semibold text-muted">
                  Em breve
                </span>
              ) : complete ? (
                <span className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-surface-2 text-sm font-semibold text-gain">
                  <Check aria-hidden className="size-4" /> Completo
                </span>
              ) : (
                <button
                  type="button"
                  disabled={short > 0}
                  onClick={() => onBuy(pack)}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-kerb-red text-sm font-bold text-on-red tabular-nums disabled:bg-surface-2 disabled:text-muted"
                >
                  {short > 0 ? (
                    `Faltam ${short}`
                  ) : (
                    <>
                      <Coins aria-hidden className="size-4" /> {pack.price}
                    </>
                  )}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
