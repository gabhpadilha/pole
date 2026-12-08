"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { type CardOwner, PackStage } from "@/components/pack-stage";
import type { Pack, RevealItem } from "@/lib/economy";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

type PackOpenerProps = {
  /** O pacote da vez, já aberto (sorteado e salvo). */
  pack: Pack;
  reveal: RevealItem;
  owner: CardOwner;
  /** Quantos pacotes ainda faltam abrir na fila. */
  remaining: number;
  onNext: () => void;
  onClose: () => void;
};

/**
 * Abre os pacotes em tela cheia, um de cada vez (ideia do `pack-opener.tsx` do Cancha Club): o palco mostra o carro e a
 * carta que vieram. Quem sorteia e salva é o Box (`box-view.tsx`); aqui é só a cena. Com movimento
 * reduzido, mostra só o resultado.
 */
export function PackOpener(props: PackOpenerProps) {
  const { onClose } = props;
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Abrindo pacote" className="fixed inset-0 z-50 overflow-hidden bg-night">
      {/* A chave refaz a cena a cada pacote da fila. */}
      <Scene key={props.pack.id} {...props} />
    </div>
  );
}

function Scene({ pack, reveal, owner, remaining, onNext, onClose }: PackOpenerProps) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  return (
    <>
      <PackStage pack={pack} item={reveal} owner={owner} reduced={reduced} onReady={handleReady} />
      {ready && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-night/90 to-transparent px-4 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] motion-safe:animate-pop">
          <button
            type="button"
            autoFocus
            onClick={remaining > 0 ? onNext : onClose}
            className="h-12 w-full max-w-xs rounded-xl bg-kerb-red text-base font-bold text-on-red"
          >
            {remaining > 0 ? `Abrir o próximo (${remaining})` : "Fechar"}
          </button>
          <Link href="/garagem" onClick={onClose} className="flex h-11 items-center text-sm text-muted underline-offset-4 hover:underline">
            Ver na Garagem
          </Link>
        </div>
      )}
    </>
  );
}
