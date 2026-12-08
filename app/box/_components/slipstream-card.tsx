import { Wind } from "lucide-react";
import { PackCover } from "@/components/pack-cover";
import { slipstreamPack } from "@/lib/economy";

/** Barra de progresso do Vácuo (vermelho e branco da zebra). */
export function SlipstreamBar({ current, goal }: { current: number; goal: number }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={current}
      aria-label="Vácuo"
      className="h-3 w-full overflow-hidden rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-kerb-red to-kerb-white transition-[width] duration-700"
        style={{ width: `${(current / goal) * 100}%` }}
      />
    </div>
  );
}

/**
 * Cartão do Vácuo no topo do Box (copiado do `garra-card.tsx` do Cancha Club): quanto falta para o Pacote Lendário.
 * Cada pacote aberto enche 1.
 */
export function SlipstreamCard({ current, goal }: { current: number; goal: number }) {
  const missing = goal - current;
  return (
    <section
      aria-labelledby="slipstream-title"
      className="chamfer flex items-center gap-3 border border-kerb-red/30 bg-gradient-to-b from-kerb-red/10 to-transparent p-4"
    >
      <PackCover pack={slipstreamPack(0)} className="w-16" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="slipstream-title" className="race flex items-center gap-1.5 text-2xl leading-none uppercase">
            <Wind aria-hidden className="size-5 text-kerb-red" /> Vácuo
          </h2>
          <p className="race text-2xl leading-none tabular-nums">
            {current}
            <span className="text-base text-muted">/{goal}</span>
          </p>
        </div>
        <SlipstreamBar current={current} goal={goal} />
        <p className="text-sm">
          A cada {goal} pacotes abertos, um <strong className="text-ink">Pacote Lendário</strong>. Faltam{" "}
          <strong className="tabular-nums">{missing}</strong>.
        </p>
      </div>
    </section>
  );
}
