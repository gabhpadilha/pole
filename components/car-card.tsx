"use client";

import type { CSSProperties } from "react";
import { CardFrame } from "@/components/card-frame";
import { RARITY_STYLE } from "@/components/rarity-tag";
import { useLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import { carImage } from "@/lib/car-art";
import { artForFrame } from "@/lib/card-art";
import type { Seller } from "@/lib/data";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore, pillarScores } from "@/lib/score";
import { type Frame, RARITIES } from "@/lib/skins";
import { photoKey } from "@/lib/storage-keys";
import { TierBadge } from "./tier-badge";

type CarCardProps = {
  seller: Seller;
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** A moldura decide a raridade, e a raridade decide o carro que vem com ela. */
  frame: Frame;
  /** Nome do carro na plaquinha. */
  carName: string;
};

/** As artes de 3/4 saem viradas para a esquerda, menos a rara: espelha para todas olharem igual. */
const FACES_RIGHT = new Set(["rara"]);

function Silhouette() {
  return (
    <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full" aria-hidden>
      <g fill="#05060a" opacity={0.9}>
        <ellipse cx={100} cy={78} rx={36} ry={44} />
        <rect x={86} y={112} width={28} height={24} />
        <path d="M14 240 C18 168 52 140 100 136 C148 140 182 168 186 240 Z" />
      </g>
    </svg>
  );
}

/** Peças fora da carta que marcam a raridade (comum não tem). */
function RarityPieces({ frame, art = false }: { frame: Frame; art?: boolean }) {
  const [main, accent] = frame.colors;
  // Com arte do Gemini, a épica já tem o neon da moldura: o anel de código sai.
  if (art && frame.rarity === "epica") return null;
  if (frame.rarity === "rara") {
    return (
      <div aria-hidden className="pointer-events-none absolute inset-y-[14%] -inset-x-[12%] -z-10">
        {[12, 30, 52, 70].map((top, index) => (
          <span
            key={top}
            className="carcard-streak absolute h-1 rounded-full shadow-[0_0_8px_#6aaeff]"
            style={{
              top: `${top}%`,
              left: index % 2 ? "auto" : 0,
              right: index % 2 ? 0 : "auto",
              width: `${22 + (index % 3) * 8}%`,
              background: `linear-gradient(90deg, transparent, ${RARITY_STYLE.rara.text}, #e8f2ff)`,
              animationDelay: `${index * 0.45}s`,
              transform: index % 2 ? "scaleX(-1)" : undefined,
            }}
          />
        ))}
      </div>
    );
  }
  if (frame.rarity === "epica") {
    return (
      <div aria-hidden className="pointer-events-none absolute -inset-x-[4%] -top-[2.2%] bottom-[5.6%] -z-10 overflow-hidden rounded-[40px] blur-[3px]">
        {/* Anel de energia girando atrás da moldura */}
        <div
          className="carcard-spin absolute top-1/2 left-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
          style={{ background: `conic-gradient(from 0deg, transparent, #a855f7, transparent 30%, ${accent}, transparent 55%, #22d3ee, transparent 80%, ${main}, transparent)` }}
        />
      </div>
    );
  }
  if (frame.rarity === "lendaria") {
    return (
      <div aria-hidden className="pointer-events-none absolute -inset-[28%] -z-10">
        <div
          className="carcard-spin-slow absolute inset-0 rounded-full opacity-70"
          style={{
            background:
              "repeating-conic-gradient(from 0deg, rgba(255,196,64,0.55) 0deg 5deg, transparent 5deg 15deg)",
            maskImage: "radial-gradient(circle, black 30%, transparent 68%)",
          }}
        />
        <div className="absolute inset-[22%] rounded-full blur-2xl" style={{ background: "rgba(255,160,30,0.35)" }} />
        {[
          [8, 30],
          [88, 22],
          [14, 70],
          [84, 64],
          [50, 6],
          [30, 92],
        ].map(([x, y], index) => (
          <span
            key={index}
            className="carcard-spark absolute size-1.5 rotate-45 bg-[#ffe08a] shadow-[0_0_8px_#ffb020]"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${index * 0.6}s` }}
          />
        ))}
      </div>
    );
  }
  return null;
}

/**
 * Carta com o carro: a moldura e o carro vêm juntos no pacote. O piloto fica no alto,
 * o carro estaciona embaixo e sai pela borda da carta; a raridade ganha peças por fora.
 * Prévia do Estúdio: as molduras ainda são de código, até chegarem as artes.
 */
export function CarCard({ seller, numbers, defaults, frame, carName }: CarCardProps) {
  const { settings } = useScoreSettings(defaults);
  const photo = useLocalValue(photoKey(seller.id));
  const { overall, stats } = averageScore(numbers, settings);
  const pillars = pillarScores(stats, settings.weights);
  const score = displayScore(overall);
  const tier = tierForScore(score);
  const [firstName = "", ...rest] = seller.name.split(" ");
  const surname = rest.at(-1) ?? firstName;
  const [main, accent] = frame.colors;
  const rarity = RARITY_STYLE[frame.rarity];
  const style = { "--main": main, "--accent": accent, "--rarity": rarity.text } as CSSProperties;
  const art = artForFrame(frame);

  const content = (
    <>
      {/* Nota geral e tier */}
      <div className="absolute top-[3%] left-[5%] z-30 flex flex-col items-start">
        <span className="race text-[25cqw] leading-[0.85] text-white tabular-nums [text-shadow:0_4px_18px_rgb(0_0_0/0.55)]">
          {score}
        </span>
        <span className="mt-0.5 text-[3.6cqw] font-bold tracking-[0.18em] text-white/85 uppercase [text-shadow:0_1px_6px_rgb(0_0_0/0.7)]">
          Geral
        </span>
        <span className="mt-1">
          <TierBadge tier={tier} size="sm" />
        </span>
      </div>

      {/* Piloto */}
      <div className="absolute inset-x-[8%] top-[6%] bottom-[44%] z-10">
        {photo ? (
          // A foto mora no aparelho (data URL): o otimizador do Next não se aplica.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="card-photo-mask size-full object-cover object-top" />
        ) : (
          <Silhouette />
        )}
      </div>

      {/* Nome, com o número pequeno ao lado */}
      <div className="absolute inset-x-0 top-[50%] z-20 flex flex-col items-center">
        <span className="relative z-10 -mb-[2.5cqw] -rotate-6 font-script text-[9cqw] leading-none text-gold [text-shadow:0_2px_8px_rgb(0_0_0/0.6)]">
          {firstName}
        </span>
        <span className="flex w-full items-center justify-center gap-[2.5cqw] bg-black/75 py-[1.6cqw]">
          <span className="race flex h-[7.5cqw] min-w-[9cqw] -skew-x-10 items-center justify-center rounded-[1.2cqw] bg-white px-[1.2cqw] text-[5.5cqw] leading-none text-night tabular-nums">
            <span className="skew-x-10">{seller.raceNumber}</span>
          </span>
          <span className="race text-[11cqw] leading-none text-white uppercase">{surname}</span>
        </span>
      </div>

      {/* Stats */}
      <dl className="absolute inset-x-[6%] top-[65%] z-20 grid grid-cols-3 overflow-hidden rounded-[2cqw] border border-white/15 bg-black/80">
        {pillars.map(({ key, short, name, score: pillarScore }) => (
          <div key={key} title={name} className="flex flex-col items-center border-r border-white/15 py-[1.6cqw] last:border-r-0">
            <dt className="text-[3.4cqw] leading-none font-bold tracking-wider text-white/70">{short}</dt>
            <dd className="race mt-[0.8cqw] text-[7.5cqw] leading-none text-white tabular-nums">{displayScore(pillarScore)}</dd>
          </div>
        ))}
      </dl>

      {/* Brilho no chão, onde o carro estaciona */}
      <div
        aria-hidden
        className="absolute inset-x-[8%] bottom-[3%] z-10 h-[6%] rounded-[50%] blur-md"
        style={{ background: `color-mix(in oklab, ${rarity.text} 45%, transparent)` }}
      />
    </>
  );

  if (art) {
    return (
      <div className="relative isolate pb-[14%]" style={style}>
        <RarityPieces frame={frame} art />
        <div className="relative w-full" style={{ aspectRatio: art.aspect }}>
          {/* Fundo do Gemini, cortado no canto de fora da moldura */}
          <div
            aria-hidden
            className="absolute inset-0 overflow-hidden bg-night"
            style={{ borderRadius: `${art.radius.x}% / ${art.radius.y}%` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.background} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_32%,rgb(0_0_0/0.35),transparent)]" />
          </div>
          {/* O conteúdo fica no miolo, livre da moldura */}
          <article
            aria-label={`Carta de ${seller.name} com o carro ${carName} (${RARITIES[frame.rarity].label}): nota geral ${score}`}
            className="@container absolute isolate"
            style={{ top: `${art.hole.top}%`, right: `${art.hole.right}%`, bottom: `${art.hole.bottom}%`, left: `${art.hole.left}%` }}
          >
            {content}
          </article>
          {/* A moldura por cima de tudo (os enfeites passam da carta) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={art.frame}
            alt=""
            aria-hidden
            className="pointer-events-none absolute z-10 max-w-none"
            style={{ left: `${art.frameBox.left}%`, top: `${art.frameBox.top}%`, width: `${art.frameBox.width}%`, height: `${art.frameBox.height}%` }}
          />
        </div>
        {/* O carro sai da carta: fica por cima da moldura e passa da borda de baixo */}
        <div className="carcard-car pointer-events-none absolute right-[4%] bottom-0 left-[4%] z-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={carImage(frame.rarity, "34")}
            alt=""
            className="w-full drop-shadow-[0_14px_14px_rgb(0_0_0/0.7)]"
            style={{ transform: FACES_RIGHT.has(frame.rarity) ? "scaleX(-1)" : undefined }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate pb-[14%]" style={style}>
      <RarityPieces frame={frame} />
      <CardFrame frame={frame}>
        <article
          aria-label={`Carta de ${seller.name} com o carro ${carName} (${RARITIES[frame.rarity].label}): nota geral ${score}`}
          className="@container relative isolate aspect-[5/8.3] w-full overflow-hidden rounded-[26px] bg-night"
        >
          {/* Fundo: faixas de pintura de corrida nas cores da edição */}
          <div
            aria-hidden
            className="absolute inset-0 -z-20"
            style={{
              background: `radial-gradient(120% 70% at 50% 0%, color-mix(in oklab, ${main} 38%, #0b0d12), #07080b 70%)`,
            }}
          />
          <div aria-hidden className="absolute top-[30%] -left-[30%] -z-10 h-[16%] w-[160%] -rotate-[24deg] opacity-80" style={{ background: main }} />
          <div aria-hidden className="absolute top-[47%] -left-[30%] -z-10 h-[3%] w-[160%] -rotate-[24deg] bg-white/85" />
          <div aria-hidden className="absolute top-[51.5%] -left-[30%] -z-10 h-[6%] w-[160%] -rotate-[24deg] opacity-90" style={{ background: accent }} />
          {content}
        </article>
      </CardFrame>

      {/* O carro sai da carta: fica por cima da moldura e passa da borda de baixo */}
      <div className="carcard-car pointer-events-none absolute right-[4%] bottom-0 left-[4%] z-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={carImage(frame.rarity, "34")}
          alt=""
          className="w-full drop-shadow-[0_14px_14px_rgb(0_0_0/0.7)]"
          style={{ transform: FACES_RIGHT.has(frame.rarity) ? "scaleX(-1)" : undefined }}
        />
      </div>
    </div>
  );
}
