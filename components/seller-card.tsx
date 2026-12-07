"use client";

import type { CSSProperties } from "react";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore, pillarScores } from "@/lib/score";
import { photoKey } from "@/lib/storage-keys";
import { CardBackdrop, CardOverlay, DriverSilhouette } from "./card-layers";
import { liveryFill } from "./livery";
import { TierBadge } from "./tier-badge";

type SellerCardProps = {
  seller: Seller;
  /** Números de todos os GPs fechados: a carta mostra a nota geral (média das notas do mês). */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
};

/** A carta do vendedor: composição fotorealista em camadas (fundo do tier, borda, flares) + dados. */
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
      <CardBackdrop tierId={tier.id} />

      <span aria-hidden className="race card-ghost absolute top-[16%] -right-[6%] z-0 text-[82cqw] leading-[0.8] tracking-[-0.04em]">
        {seller.raceNumber}
      </span>

      <div className="absolute top-[5.5%] left-[7%] z-40 flex flex-col items-start gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-3 py-1 text-xs font-extrabold tracking-widest text-white uppercase shadow-lg backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-[var(--livery)] shadow-[0_0_8px_var(--livery)]" aria-hidden />
          Geral
        </span>
        <span className="text-[11px] font-bold tracking-wider text-white/90 uppercase [text-shadow:0_2px_8px_rgb(0_0_0/0.8)]">
          Média de {numbers.length} GPs
        </span>
      </div>

      <div className="absolute top-[3.5%] right-[6.5%] z-40 text-right">
        <span className="race block bg-gradient-to-b from-white via-white to-white/75 bg-clip-text text-[25cqw] leading-[0.85] font-black text-transparent tabular-nums drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">
          {score}
        </span>
        <span className="mt-1.5 flex items-center justify-end gap-2">
          <TierBadge tier={tier} size="sm" />
        </span>
      </div>

      <dl className="absolute top-[27%] right-[4.5%] z-40 w-[14cqw] overflow-hidden rounded-xl border border-white/20 bg-black/60 pt-1 pb-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_28px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {pillars.map(({ key, short, name, score: pillarScore }) => (
          <div key={key} title={name} className="flex flex-col items-center border-b border-white/15 py-2 last:border-b-0">
            <dt className="text-[11px] leading-none font-bold tracking-wider text-white/75">{short}</dt>
            <dd className="race text-2xl leading-tight font-black text-white not-italic tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
              {displayScore(pillarScore)}
            </dd>
          </div>
        ))}
        <span aria-hidden className="mx-auto mt-0.5 block h-0.5 w-3/5 rounded-full bg-[var(--livery)] opacity-90" />
      </dl>

      <div className="absolute right-[14%] bottom-[12%] left-[8%] z-10 h-[68%]">
        {photo ? (
          // A foto mora no aparelho (data URL): o otimizador de imagem do Next não se aplica.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            className="card-photo-mask size-full object-cover object-top drop-shadow-[0_12px_24px_rgba(0,0,0,0.8)]"
          />
        ) : (
          <DriverSilhouette />
        )}
      </div>

      <div aria-hidden className="card-fade absolute inset-x-0 bottom-0 z-20 h-[38%]" />
      <CardOverlay tierId={tier.id} />

      <h2 className="absolute inset-x-0 bottom-[4.5%] z-40 text-center">
        <span className="relative z-10 block translate-y-[20px] -rotate-8 font-script text-[14cqw] leading-none text-gold drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
          {firstName}
        </span>
        <span className="race card-surname block bg-gradient-to-b from-white via-white to-white/80 bg-clip-text leading-[0.9] font-black tracking-[-0.02em] text-transparent uppercase not-italic drop-shadow-[0_6px_18px_rgba(0,0,0,0.9)]">
          {surname}
        </span>
      </h2>
    </article>
  );
}
