"use client";

import type { CSSProperties } from "react";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore, pillarScores } from "@/lib/score";
import { photoKey } from "@/lib/storage-keys";
import { tierForScore } from "@/lib/garage";
import { TierBadge } from "./tier-badge";
import { liveryFill } from "./livery";

type SellerCardProps = {
  seller: Seller;
  /** Números de todos os GPs fechados: a carta mostra a nota geral (média das notas do mês). */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
};

/** Silhueta no lugar da foto, até o vendedor mandar a dele. */
function Silhouette() {
  return (
    <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full" aria-hidden>
      <g fill="var(--color-night)" opacity={0.85}>
        <ellipse cx={100} cy={78} rx={36} ry={44} />
        <rect x={86} y={112} width={28} height={24} />
        <path d="M14 240 C18 168 52 140 100 136 C148 140 182 168 186 240 Z" />
      </g>
      <path d="M64 146 L82 240 M136 146 L118 240" stroke="var(--livery)" strokeWidth={7} opacity={0.85} />
    </svg>
  );
}

/** A carta do vendedor: acabamento do tier com borda fina e detalhes na cor do piloto. */
export function SellerCard({ seller, numbers, defaults }: SellerCardProps) {
  const { settings } = useScoreSettings(defaults);
  const photo = useLocalValue(photoKey(seller.id));
  const livery = useDriverLivery(seller.id, seller.livery);
  const { overall, stats } = averageScore(numbers, settings);
  const score = displayScore(overall);
  const tier = tierForScore(score);
  const pillars = pillarScores(stats, settings.weights);

  const [firstName = "", ...rest] = seller.name.split(" ");
  const surname = rest.at(-1) ?? firstName;
  const style = {
    "--livery": liveryFill(livery),
    "--len": Math.max(4, surname.length),
  } as CSSProperties;

  return (
    <article
      style={style}
      data-tier={tier.id}
      aria-label={`Carta de ${seller.name}: nota geral ${score}, tier ${tier.name}`}
      className="@container card-face relative isolate aspect-[5/8.3] w-full overflow-hidden rounded-[26px]"
    >
      <div aria-hidden className="card-panel absolute top-[11%] right-[6%] bottom-[18%] left-[12%] -z-20 rounded-2xl opacity-85" />
      <span aria-hidden className="race card-ghost absolute top-[16%] -right-[6%] -z-10 text-[82cqw] leading-[0.8] tracking-[-0.04em]">
        {seller.raceNumber}
      </span>

      <div className="absolute top-[5.5%] left-[7%] z-40 flex flex-col items-start gap-1">
        <span className="race -skew-x-10 rounded-sm bg-white px-2.5 py-1 text-[22px] leading-none text-night shadow-lg">
          Geral
        </span>
        <span className="text-xs font-bold tracking-wider text-white uppercase [text-shadow:0_1px_6px_rgb(0_0_0/0.5)]">
          Média de {numbers.length} GPs
        </span>
      </div>

      <div className="absolute top-[2.5%] right-[6%] z-40 text-right text-white [text-shadow:0_4px_20px_rgb(0_0_0/0.35)]">
        <span className="race block text-[26cqw] leading-[0.85] font-black tabular-nums">{score}</span>
        <span className="mt-1 flex items-center justify-end gap-2">
          <TierBadge tier={tierForScore(score)} size="sm" />
        </span>
      </div>

      <dl className="card-rail absolute top-[27%] right-[4.5%] z-40 w-[13.5cqw] rounded-t-lg border-2 border-b-0 border-white/90 pt-1.5 pb-6 backdrop-blur-sm">
        {pillars.map(({ key, short, name, score: pillarScore }) => (
          <div key={key} title={name} className="flex flex-col items-center border-b border-white/35 py-2 last:border-b-0">
            <dt className="text-xs leading-none font-bold tracking-wide text-white/85">{short}</dt>
            <dd className="race text-2xl leading-tight font-black text-white not-italic tabular-nums">
              {displayScore(pillarScore)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="absolute right-[14%] bottom-[12%] left-[8%] z-10 h-[68%]">
        {photo ? (
          // A foto mora no aparelho (data URL): o otimizador de imagem do Next não se aplica.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="card-photo-mask size-full object-cover object-top" />
        ) : (
          <Silhouette />
        )}
      </div>

      <div aria-hidden className="card-fade absolute inset-x-0 bottom-0 z-20 h-[34%]" />
      <div aria-hidden className="card-streak absolute top-[20%] -left-[20%] z-30 h-0.5 w-[140%] -rotate-[34deg]" />
      <div aria-hidden className="card-streak absolute top-[58%] -left-[20%] z-30 h-0.5 w-[140%] -rotate-[34deg] opacity-60" />

      <h2 className="absolute inset-x-0 bottom-[4%] z-40 text-center">
        <span className="relative z-10 block translate-y-[22px] -rotate-8 font-script text-[14cqw] leading-none text-gold [text-shadow:0_2px_10px_rgb(0_0_0/0.35)]">
          {firstName}
        </span>
        <span className="race card-surname block leading-[0.9] font-black tracking-[-0.02em] text-white uppercase not-italic [text-shadow:0_6px_24px_rgb(0_0_0/0.4)]">
          {surname}
        </span>
      </h2>
    </article>
  );
}
