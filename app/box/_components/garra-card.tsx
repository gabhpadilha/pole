import { Flame } from "lucide-react";
import { PackCover } from "@/components/pack-cover";
import { garraPack } from "@/lib/economy";

/** Barra de progresso da Garra (laranja, a cor da chama). */
export function GarraBar({ current, goal }: { current: number; goal: number }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={current}
      aria-label="Garra"
      className="h-3 w-full overflow-hidden rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300 transition-[width] duration-700"
        style={{ width: `${(current / goal) * 100}%` }}
      />
    </div>
  );
}

/**
 * Cartão da Garra no topo do Box (copiado do `garra-card.tsx` do Cancha Club): quanto falta para o Pacote Lendário.
 * Cada pacote aberto enche 1.
 */
export function GarraCard({ current, goal }: { current: number; goal: number }) {
  const missing = goal - current;
  return (
    <section
      aria-labelledby="garra-title"
      className="chamfer flex items-center gap-3 border border-orange-400/30 bg-gradient-to-b from-orange-500/10 to-transparent p-4"
    >
      <PackCover pack={garraPack(0)} className="w-16" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="garra-title" className="race flex items-center gap-1.5 text-2xl leading-none uppercase">
            <Flame aria-hidden className="size-5 text-orange-400" /> Garra
          </h2>
          <p className="race text-2xl leading-none tabular-nums">
            {current}
            <span className="text-base text-muted">/{goal}</span>
          </p>
        </div>
        <GarraBar current={current} goal={goal} />
        <p className="text-sm">
          A cada {goal} pacotes abertos, um <strong className="text-orange-300">Pacote Lendário</strong>. Faltam{" "}
          <strong className="tabular-nums">{missing}</strong>.
        </p>
      </div>
    </section>
  );
}
