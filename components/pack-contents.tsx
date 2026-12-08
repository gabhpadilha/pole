import Link from "next/link";
import { CarCard } from "@/components/car-card";
import type { CardOwner } from "@/components/pack-stage";
import { RarityTag } from "@/components/rarity-tag";
import type { RevealItem } from "@/lib/economy";
import { eventCarForFrame } from "@/lib/event-cars";
import { RARITY_ORDER } from "@/lib/skins";

/** Da mais rara para a mais comum (lendária primeiro). */
export function sortByRarity(items: RevealItem[]): RevealItem[] {
  return items.toSorted((a, b) => RARITY_ORDER.indexOf(b.frame.rarity) - RARITY_ORDER.indexOf(a.frame.rarity));
}

type PackContentsProps = {
  items: RevealItem[];
  owner: CardOwner;
  /** Linha de cima, ex.: "Vácuo completo · Pacote Lendário". */
  subtitle: string;
  /** Texto do botão principal ("Fechar" ou "Abrir o próximo (N)"). */
  continueLabel: string;
  onContinue: () => void;
  /** Mais pacotes na fila: o botão principal abre o próximo e "Ver na Garagem" fica de apoio. */
  hasNext: boolean;
  onLeave: () => void;
};

/**
 * Tela "O que veio no pacote" (ideia do `pack-contents.tsx` do Cancha Club): depois da animação, que mostra a carta mais
 * rara, aparecem todas lado a lado, da mais rara para a mais comum.
 */
export function PackContents({ items, owner, subtitle, continueLabel, onContinue, hasNext, onLeave }: PackContentsProps) {
  const sorted = sortByRarity(items);
  const refund = sorted.reduce((sum, item) => sum + item.refund, 0);
  return (
    <div className="floodlight flex min-h-full flex-col items-center gap-6 px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <header className="flex flex-col items-center gap-1 text-center motion-safe:animate-pop">
        <span className="text-xs font-semibold tracking-[0.2em] text-kerb-red uppercase">{subtitle}</span>
        <h2 className="race text-3xl uppercase">O que veio no pacote</h2>
        <p className="text-sm text-muted">{sorted.length} itens</p>
      </header>

      <ol className="grid w-full max-w-sm grid-cols-3 gap-x-3 gap-y-4">
        {sorted.map((item, index) => (
          <li key={index} className="flex flex-col items-center gap-1.5 text-center motion-safe:animate-pop" style={{ animationDelay: `${index * 120}ms` }}>
            {/* O par inteiro, carta e carro, em miniatura. */}
            <div className="w-full">
              <CarCard
                seller={owner.seller}
                numbers={owner.numbers}
                defaults={owner.defaults}
                frame={item.frame}
                carName={eventCarForFrame(item.frame.id)?.name ?? item.frame.name}
                car={eventCarForFrame(item.frame.id)}
              />
            </div>
            <span className="mt-1 text-sm leading-tight font-bold">{item.frame.name}</span>
            <RarityTag rarity={item.frame.rarity} />
            {item.duplicate ? (
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">Repetida · +{item.refund}</span>
            ) : (
              <span className="rounded-full bg-gain/15 px-2 py-0.5 text-xs font-semibold text-gain">Nova!</span>
            )}
          </li>
        ))}
      </ol>

      {refund > 0 && (
        <p className="max-w-xs text-center text-sm text-muted">
          Repetidas viram fichas: <strong className="text-ink tabular-nums">+{refund}</strong> no seu saldo.
        </p>
      )}

      <div className="mt-auto flex w-full max-w-xs flex-col gap-2">
        {hasNext ? (
          <>
            <button type="button" autoFocus onClick={onContinue} className="h-12 rounded-xl bg-kerb-red text-base font-bold text-on-red">
              {continueLabel}
            </button>
            <Link href="/garagem#molduras" onClick={onLeave} className="flex h-11 items-center justify-center text-sm text-muted underline-offset-4 hover:underline">
              Ver na Garagem
            </Link>
          </>
        ) : (
          <>
            <Link href="/garagem#molduras" onClick={onLeave} className="flex h-12 items-center justify-center rounded-xl bg-kerb-red text-base font-bold text-on-red">
              Ver na Garagem
            </Link>
            <button type="button" autoFocus onClick={onContinue} className="h-12 rounded-xl bg-surface-2 text-base font-semibold">
              {continueLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
