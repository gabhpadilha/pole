"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Wind } from "lucide-react";
import { PackContents, sortByRarity } from "@/components/pack-contents";
import { PackStage } from "@/components/pack-stage";
import { type Pack, type RevealItem, SLIPSTREAM_GOAL, isSlipstreamPack } from "@/lib/economy";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** Quanto o pacote encheu do Vácuo, para a linha "+1 de Vácuo" (o Pacote Lendário não conta). */
export type SlipstreamGain = { after: number; full: boolean };

type PackOpenerProps = {
  /** O pacote da vez, já aberto (sorteado e salvo). */
  pack: Pack;
  reveal: RevealItem[];
  slipstream: SlipstreamGain | null;
  /** Quantos pacotes ainda faltam abrir na fila. */
  remaining: number;
  /** O próximo da fila é o Pacote Lendário do Vácuo. */
  nextIsSlipstream: boolean;
  /** Cor do piloto em hex, para o carro que sai no pacote. */
  paint: string;
  onNext: () => void;
  onClose: () => void;
};

/** "+1 de Vácuo" com a barra, depois da moldura. */
function SlipstreamGainLine({ slipstream }: { slipstream: SlipstreamGain }) {
  const current = slipstream.full ? SLIPSTREAM_GOAL : slipstream.after % SLIPSTREAM_GOAL;
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5 rounded-xl border border-kerb-red/30 bg-night/70 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="race flex items-center gap-1 text-lg leading-none text-ink">
          <Wind aria-hidden className="size-4" /> +1 de Vácuo
        </span>
        <span className="race text-base leading-none tabular-nums">
          {current}/{SLIPSTREAM_GOAL}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-gradient-to-r from-kerb-red to-kerb-white" style={{ width: `${(current / SLIPSTREAM_GOAL) * 100}%` }} />
      </div>
      {slipstream.full && <p className="text-sm font-semibold text-ink">Vácuo completo! Você ganhou o Pacote Lendário.</p>}
    </div>
  );
}

function contentsSubtitle(pack: Pack): string {
  return isSlipstreamPack(pack) ? "Vácuo completo · Pacote Lendário" : pack.name;
}

type Step = "stage" | "contents";

/**
 * Abre os pacotes em tela cheia, um de cada vez (ideia do `pack-opener.tsx` do Cancha Club): o palco mostra a moldura mais
 * rara, depois "O que veio no pacote". Quem sorteia e salva é o Box (`box-view.tsx`); aqui é só a cena. Com movimento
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

function Scene({ pack, reveal, slipstream, remaining, nextIsSlipstream, paint, onNext, onClose }: PackOpenerProps) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const [step, setStep] = useState<Step>("stage");
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  const rarest = sortByRarity(reveal)[0];
  const continueLabel = nextIsSlipstream ? "Abrir o Pacote Lendário" : remaining > 0 ? `Abrir o próximo (${remaining})` : "Fechar";
  const handleContinue = remaining > 0 ? onNext : onClose;

  if (step === "contents") {
    return (
      <div className="absolute inset-0 overflow-y-auto">
        <PackContents
          items={reveal}
          subtitle={contentsSubtitle(pack)}
          continueLabel={continueLabel}
          onContinue={handleContinue}
          hasNext={remaining > 0}
          onLeave={onClose}
        />
      </div>
    );
  }

  return (
    <>
      <PackStage pack={pack} item={rarest} paint={paint} reduced={reduced} onReady={handleReady} />
      {ready && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-night/90 to-transparent px-4 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] motion-safe:animate-pop">
          {slipstream && <SlipstreamGainLine slipstream={slipstream} />}
          <button
            type="button"
            autoFocus
            onClick={() => setStep("contents")}
            className="h-12 w-full max-w-xs rounded-xl bg-kerb-red text-base font-bold text-on-red"
          >
            Ver o que veio no pacote ({reveal.length})
          </button>
          <Link href="/garagem#molduras" onClick={onClose} className="flex h-11 items-center text-sm text-muted underline-offset-4 hover:underline">
            Ver na Garagem
          </Link>
        </div>
      )}
    </>
  );
}
