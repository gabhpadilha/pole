"use client";

import type { CSSProperties } from "react";
import { CarArt } from "@/components/car-art";
import { TierBadge } from "@/components/tier-badge";
import { liveryFill } from "@/components/livery";
import { useLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import { type Seller, DEALERSHIP_NAME } from "@/lib/data";
import { STARTER_CAR, getCarById, tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, cardScore, displayScore } from "@/lib/score";
import { carKey, photoKey } from "@/lib/storage-keys";

type PodiumPosterProps = {
  seller: Seller;
  numbers: SellerNumbers;
  defaults: ScoreSettings;
  gpLabel: string;
  /** Desenho do circuito (caminho SVG da pista do Pole). */
  circuit: string;
  circuitViewBox: string;
  result: string;
};

/** O pôster do vencedor, para postar no story ou mandar no grupo. */
export function PodiumPoster({ seller, numbers, defaults, gpLabel, circuit, circuitViewBox, result }: PodiumPosterProps) {
  const { settings } = useScoreSettings(defaults);
  const photo = useLocalValue(photoKey(seller.id));
  const savedCar = getCarById(useLocalValue(carKey(seller.id)));
  const score = displayScore(cardScore(numbers, settings).overall);
  const car = savedCar ?? STARTER_CAR;
  const paint = liveryFill(seller.livery);
  const [firstName = "", ...rest] = seller.name.split(" ");
  const surname = rest.join(" ") || firstName;

  return (
    <article
      style={{ "--livery": paint } as CSSProperties}
      aria-label={`Pôster: ${seller.name}, P1 no ${gpLabel}`}
      className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-lg bg-night"
    >
      {/* Diagonal na cor do vencedor, embaixo */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[42%] bg-[var(--livery)] [clip-path:polygon(0_0,50%_45%,100%_0,100%_100%,0_100%)]" />
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(90%_60%_at_50%_10%,#1a2b57,transparent)]" />

      <div className="absolute top-[4%] right-[5%] left-[5%] flex items-center justify-between">
        <span className="race text-lg leading-none text-white">
          Pole<span className="text-kerb-red">.</span>
        </span>
        <svg viewBox={circuitViewBox} className="h-10 w-8" aria-hidden>
          <path d={circuit} fill="none" stroke="white" strokeWidth={22} strokeLinecap="round" />
        </svg>
      </div>

      <div className="absolute top-[15%] right-[5%] left-[5%] z-20 flex items-stretch gap-2">
        <div className="flex flex-col justify-center border-[3px] border-[var(--livery)] bg-night/80 px-2.5 py-1.5">
          <span className="race text-xl leading-none text-white uppercase not-italic">{firstName}</span>
          <span className="race text-xl leading-none text-[var(--livery)] uppercase not-italic">{surname}</span>
        </div>
        <div className="flex flex-1 items-center justify-center bg-[var(--livery)]">
          <span className="race text-5xl leading-none text-night not-italic">P1</span>
        </div>
      </div>
      <div className="absolute top-[31%] left-[5%] z-20 flex items-center gap-2">
        <span className="h-2.5 w-2.5 bg-white" aria-hidden />
        <span className="race text-sm text-white uppercase not-italic">{gpLabel}</span>
      </div>

      <div className="absolute inset-x-[18%] top-[22%] bottom-[18%] -z-10">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="card-photo-mask size-full object-cover object-top opacity-95" />
        ) : (
          <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full" aria-hidden>
            <g fill="#050a18" opacity={0.9}>
              <ellipse cx={100} cy={78} rx={36} ry={44} />
              <rect x={86} y={112} width={28} height={24} />
              <path d="M14 240 C18 168 52 140 100 136 C148 140 182 168 186 240 Z" />
            </g>
          </svg>
        )}
      </div>

      <CarArt car={car} paint={paint} className="absolute inset-x-[4%] bottom-[9%] z-20 w-[92%] drop-shadow-xl" />

      <div className="absolute inset-x-[5%] bottom-[3%] z-20 flex items-end justify-between gap-2 text-white">
        <span className="flex items-center gap-2">
          <span className="race text-base not-italic">No. {seller.raceNumber}</span>
          <TierBadge tier={tierForScore(score)} score={score} size="sm" />
        </span>
        <span className="text-right text-xs font-bold tracking-wide uppercase">
          {result}
          <br />
          {DEALERSHIP_NAME}
        </span>
      </div>
    </article>
  );
}
