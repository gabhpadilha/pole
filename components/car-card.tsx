"use client";

import type { CSSProperties } from "react";
import { CardFrame } from "@/components/card-frame";
import { RARITY_STYLE } from "@/components/rarity-tag";
import { carImage } from "@/lib/car-art";
import { artForFrame } from "@/lib/card-art";
import { type EventCar, eventCarImage } from "@/lib/event-cars";
import type { Seller } from "@/lib/types";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore, pillarScores } from "@/lib/score";
import { type Frame, RARITIES } from "@/lib/skins";

type CarCardProps = {
  seller: Seller;
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** A moldura decide a raridade, e a raridade decide o carro que vem com ela. */
  frame: Frame;
  /** Nome do carro na plaquinha. */
  carName: string;
  /** Carro de evento: a carta sai nas cores da pintura dele e mostra a arte dele. */
  car?: EventCar;
  /** Só a carta, sem o carro estacionado na frente (a abertura do pacote traz o carro à parte). */
  hideCar?: boolean;
  /** Só o design da carta (moldura e fundo), sem nota, stats, foto e nome: a revelação do pacote. */
  designOnly?: boolean;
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
function RarityPieces({ frame, art = false, ring }: { frame: Frame; art?: boolean; ring?: string }) {
  const [main, accent] = frame.colors;
  // Com arte do Gemini, a épica já tem o neon da moldura: o anel de código sai.
  if (art && frame.rarity === "epica") return null;
  // Lendária com arte: o anel do Gemini gira devagar atrás da carta, com o brilho e as faíscas.
  if (art && frame.rarity === "lendaria" && ring) {
    // Centrado no meio da carta (o pai é a caixa da carta, sem o carro embaixo).
    return (
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[116%] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-[18%] rounded-full blur-2xl" style={{ background: "rgba(255,160,30,0.3)" }} />
        {/* Recortado num círculo: girando, o quadrado da imagem não passa da tela. */}
        <div className="absolute inset-0 overflow-hidden rounded-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ring} alt="" className="carcard-spin-slow size-full" />
        </div>
        {[
          [6, 24],
          [92, 18],
          [4, 72],
          [94, 66],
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
export function CarCard({ seller, numbers, defaults, frame, carName, car, hideCar = false, designOnly = false }: CarCardProps) {
  const settings = defaults;
  const photo = seller.photoUrl;
  const { overall, stats } = averageScore(numbers, settings);
  const pillars = pillarScores(stats, settings.weights);
  const score = displayScore(overall);
  const [firstName = "", ...rest] = seller.name.split(" ");
  const surname = rest.at(-1) ?? firstName;
  const [main, accent] = frame.colors;
  const rarity = RARITY_STYLE[frame.rarity];
  const style = { "--main": main, "--accent": accent, "--rarity": rarity.text } as CSSProperties;
  const art = artForFrame(frame);
  const [stripeA, stripeB] = car?.stripes ?? [main, accent];
  const carSrc = car ? eventCarImage(car, "34") : carImage(frame.rarity, "34");
  // As artes dos carros de evento já saem viradas para a esquerda.
  const carFlip = !car && FACES_RIGHT.has(frame.rarity) ? "scaleX(-1)" : undefined;

  const label = designOnly
    ? `Carta do carro ${carName} (${RARITIES[frame.rarity].label})`
    : `Carta de ${seller.name} com o carro ${carName} (${RARITIES[frame.rarity].label}): nota geral ${score}`;

  const content = designOnly ? null : (
    <>
      {/* Número grande atrás do piloto, bem apagado */}
      {seller.raceNumber > 0 && (
        <span aria-hidden className="race absolute top-[14%] -left-[6%] -z-10 text-[78cqw] leading-[0.8] text-white/[0.08]">
          {seller.raceNumber}
        </span>
      )}

      {/* Nota geral grande no alto à direita */}
      <div className="absolute top-[2%] right-[5%] z-30 flex flex-col items-end text-white">
        <span className="race text-[27cqw] leading-[0.85] tabular-nums [text-shadow:0_4px_20px_rgb(0_0_0/0.5)]">{score}</span>
        <span className="text-[3.4cqw] font-bold tracking-[0.2em] text-white/85 uppercase [text-shadow:0_1px_6px_rgb(0_0_0/0.7)]">
          Geral
        </span>
      </div>

      {/* Stats na coluna da direita */}
      <dl className="absolute top-[27%] right-[4%] z-30 flex w-[14cqw] flex-col rounded-t-[1.5cqw] border-2 border-b-0 border-white/85 bg-black/25 pt-[1cqw] pb-[5cqw]">
        {pillars.map(({ key, short, name, score: pillarScore }) => (
          <div key={key} title={name} className="flex flex-col items-center border-b border-white/35 py-[1.8cqw] last:border-b-0">
            <dt className="text-[3.4cqw] leading-none font-bold tracking-wide text-white/85">{short}</dt>
            <dd className="race mt-[0.6cqw] text-[6.5cqw] leading-none text-white tabular-nums">{displayScore(pillarScore)}</dd>
          </div>
        ))}
      </dl>

      {/* Piloto grande no centro */}
      {/* Largura toda e até o pé da carta, passando por baixo do nome (pedido do dono em 2026-12-09) */}
      <div className="absolute inset-x-0 top-[13%] bottom-0 z-10">
        {photo ? (
          // A foto mora no aparelho (data URL): o otimizador do Next não se aplica.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="size-full object-cover object-top" />
        ) : (
          <Silhouette />
        )}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[34%] bg-gradient-to-t from-black/80 to-transparent" />

      {/* Nome grande embaixo, com o primeiro nome em script por cima */}
      <h2 className="absolute inset-x-0 bottom-[9%] z-20 text-center">
        <span className="relative z-10 block translate-y-[4.5cqw] -rotate-8 font-script text-[13cqw] leading-none text-gold [text-shadow:0_2px_10px_rgb(0_0_0/0.45)]">
          {firstName}
        </span>
        <span
          className="race block leading-[0.9] text-white uppercase [text-shadow:0_6px_24px_rgb(0_0_0/0.45)]"
          style={{ fontSize: `${Math.min(22, 96 / Math.max(4, surname.length))}cqw` }}
        >
          {surname}
        </span>
      </h2>
    </>
  );

  if (art) {
    return (
      <div className={`relative isolate ${hideCar ? "" : "pb-[30%]"}`} style={style}>
        <div className="relative w-full" style={{ aspectRatio: art.aspect }}>
          <RarityPieces frame={frame} art ring={art.ring} />
          {/* Fundo do Gemini, recolhido até o meio da faixa da moldura (que é sólida), para não vazar no canto */}
          <div
            aria-hidden
            className="absolute overflow-hidden bg-night"
            style={{
              top: `${art.hole.top / 2}%`,
              right: `${art.hole.right / 2}%`,
              bottom: `${art.hole.bottom / 2}%`,
              left: `${art.hole.left / 2}%`,
              borderRadius: `${art.radius.x}% / ${art.radius.y}%`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.background} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_32%,rgb(0_0_0/0.35),transparent)]" />
          </div>
          {/* O conteúdo fica no miolo, livre da moldura */}
          <article
            aria-label={label}
            className="@container absolute isolate overflow-hidden"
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
        {!hideCar && (
          <div className="carcard-car pointer-events-none absolute right-[9%] bottom-0 left-[9%] z-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={carSrc}
              alt=""
              className="w-full drop-shadow-[0_14px_14px_rgb(0_0_0/0.7)]"
              style={{ transform: carFlip }}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative isolate ${hideCar ? "" : "pb-[30%]"}`} style={style}>
      <RarityPieces frame={frame} />
      <CardFrame frame={frame}>
        <article
          aria-label={label}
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
          <div aria-hidden className="absolute top-[30%] -left-[30%] -z-10 h-[16%] w-[160%] -rotate-[24deg] opacity-80" style={{ background: stripeA }} />
          <div aria-hidden className="absolute top-[47%] -left-[30%] -z-10 h-[3%] w-[160%] -rotate-[24deg] bg-white/85" />
          <div aria-hidden className="absolute top-[51.5%] -left-[30%] -z-10 h-[6%] w-[160%] -rotate-[24deg] opacity-90" style={{ background: stripeB }} />
          {content}
        </article>
      </CardFrame>

      {/* O carro sai da carta: fica por cima da moldura e passa da borda de baixo */}
      {!hideCar && (
        <div className="carcard-car pointer-events-none absolute right-[9%] bottom-0 left-[9%] z-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={carSrc}
            alt=""
            className="w-full drop-shadow-[0_14px_14px_rgb(0_0_0/0.7)]"
            style={{ transform: carFlip }}
          />
        </div>
      )}
    </div>
  );
}
