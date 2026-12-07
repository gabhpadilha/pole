import { useId } from "react";
import type { TierId } from "@/lib/garage";

/**
 * Fundo fotorealista da carta: textura gerada por tier + glow atmosférico
 * na cor do piloto (--livery) + vinheta sutil no topo para garantir leitura da nota.
 */
export function CardBackdrop({ tierId }: { tierId: TierId }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/cards/bg-${tierId}.webp`}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-30 size-full object-cover select-none"
      />
      {/* Banho de cor do piloto sobre o material fotorealista */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 opacity-85 mix-blend-soft-light"
        style={{
          background:
            "radial-gradient(105% 65% at 50% 8%, color-mix(in oklab, var(--livery) 55%, transparent), transparent 72%), radial-gradient(85% 55% at 15% 85%, color-mix(in oklab, var(--livery) 38%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(95% 50% at 50% 0%, color-mix(in oklab, var(--livery) 26%, transparent), transparent 65%)",
        }}
      />
      {/* Scrim escuro sutil no topo para leitura nítida da nota e selo em qualquer tier (incl. Elite) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42%]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6, 7, 10, 0.72) 0%, rgba(6, 7, 10, 0.28) 60%, transparent 100%)",
        }}
      />
    </>
  );
}

/**
 * Camadas superiores da carta: partículas/flares nos cantos, moldura metálica
 * do tier em screen blend e borda fina luminosa na cor do piloto (--livery).
 */
export function CardOverlay({ tierId, compact = false }: { tierId: TierId; compact?: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/cards/details-fx.webp"
        alt=""
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-20 size-full object-cover mix-blend-screen select-none ${
          compact ? "opacity-45" : "opacity-55"
        }`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/cards/frame-${tierId}.webp`}
        alt=""
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-30 size-full object-cover mix-blend-screen select-none ${
          compact ? "opacity-85" : "opacity-90"
        }`}
      />
      {/* Borda fina na cor do piloto envolvendo toda a carta */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
        style={{
          boxShadow: compact
            ? "inset 0 0 0 1.75px var(--livery), inset 0 0 14px color-mix(in oklab, var(--livery) 30%, transparent)"
            : "inset 0 0 0 2px var(--livery), inset 0 0 18px color-mix(in oklab, var(--livery) 32%, transparent)",
        }}
      />
    </>
  );
}

/**
 * Silhueta refinada de piloto com macacão de corrida, gradiente metálico escuro
 * e luz de recorte na cor do piloto, até o vendedor subir a própria foto.
 */
export function DriverSilhouette() {
  const uid = useId().replace(/:/g, "");
  const bodyGrad = `suit-${uid}`;
  const rimGrad = `rim-${uid}`;
  const visorGlow = `halo-${uid}`;

  return (
    <svg viewBox="0 0 240 280" preserveAspectRatio="xMidYMax meet" className="size-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]" aria-hidden>
      <defs>
        <linearGradient id={bodyGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#262b36" />
          <stop offset="48%" stopColor="#12151c" />
          <stop offset="100%" stopColor="#07080b" />
        </linearGradient>
        <linearGradient id={rimGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
          <stop offset="45%" stopColor="var(--livery)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
        </linearGradient>
        <radialGradient id={visorGlow} cx="50%" cy="32%" r="48%">
          <stop offset="0%" stopColor="var(--livery)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--livery)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo de estúdio atrás dos ombros */}
      <ellipse cx={120} cy={112} rx={95} ry={90} fill={`url(#${visorGlow})`} />

      {/* Tronco e ombros com corte de macacão */}
      <path
        d="M16 280 L24 218 C27 188 46 170 84 162 L98 152 L142 152 L156 162 C194 170 213 188 216 218 L224 280 Z"
        fill={`url(#${bodyGrad})`}
        stroke={`url(#${rimGrad})`}
        strokeWidth={1.6}
      />

      {/* Pescoço e gola alta do macacão */}
      <path
        d="M96 154 L100 124 L140 124 L144 154 C132 162 108 162 96 154 Z"
        fill="#101319"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth={1.2}
      />
      <path
        d="M84 162 L102 186 L138 186 L156 162"
        fill="none"
        stroke="var(--livery)"
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.9}
      />

      {/* Faixas de ombro e costura central do macacão */}
      <path
        d="M52 178 L78 280 M188 178 L162 280"
        fill="none"
        stroke="var(--livery)"
        strokeWidth={3.5}
        opacity={0.8}
      />
      <path d="M120 186 L120 280" stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />

      {/* Cabeça estilizada com luz de estúdio sutil */}
      <path
        d="M120 34 C94 34 78 55 79 84 C80 112 96 134 120 134 C144 134 160 112 161 84 C162 55 146 34 120 34 Z"
        fill={`url(#${bodyGrad})`}
        stroke={`url(#${rimGrad})`}
        strokeWidth={1.6}
      />
    </svg>
  );
}
