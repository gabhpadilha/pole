"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useDriverLivery } from "@/hooks/use-driver-livery";
import { useLocalValue } from "@/hooks/use-local-value";
import { useScoreSettings } from "@/hooks/use-score-settings";
import type { Seller } from "@/lib/data";
import { tierForScore } from "@/lib/garage";
import { type ScoreSettings, type SellerNumbers, averageScore, displayScore } from "@/lib/score";
import { photoKey } from "@/lib/storage-keys";
import { CardBackdrop, CardOverlay, DriverSilhouette } from "./card-layers";
import { liveryFill } from "./livery";
import { TierBadge } from "./tier-badge";

type MiniCardProps = {
  seller: Seller;
  /** Um GP (carta do mês) ou todos os GPs fechados (nota geral, a média). */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** Rótulo curto do canto, como "#1" ou "Nov". Sem rótulo, o canto fica livre. */
  label?: string;
  /** Linha de baixo do rótulo, como "P2". */
  sublabel?: string;
  href?: string;
};

/** A carta pequena em camadas fotorealistas: para o grid de pilotos e a galeria. */
export function MiniCard({ seller, numbers, defaults, label, sublabel, href }: MiniCardProps) {
  const { settings } = useScoreSettings(defaults);
  const photo = useLocalValue(photoKey(seller.id));
  const livery = useDriverLivery(seller.id, seller.livery);
  const score = displayScore(averageScore(numbers, settings).overall);
  const tier = tierForScore(score);
  const surname = seller.name.split(" ").at(-1) ?? seller.name;
  const style = { "--livery": liveryFill(livery), "--len": Math.max(4, surname.length) } as CSSProperties;

  const face = (
    <article
      style={style}
      data-tier={tier.id}
      aria-label={`${seller.name}${label ? `, ${label}` : ""}${sublabel ? ` ${sublabel}` : ""}: nota ${score}`}
      className="@container card-face relative isolate aspect-[5/7] w-full overflow-hidden rounded-2xl"
    >
      <CardBackdrop tierId={tier.id} />

      <span aria-hidden className="race card-ghost absolute top-[18%] -right-[8%] z-0 text-[80cqw] leading-[0.8]">
        {seller.raceNumber}
      </span>

      {label && (
        <span className="absolute top-[7%] left-[8.5%] z-40 flex flex-col text-white uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          <span className="race text-[clamp(11px,10.5cqw,18px)] leading-none not-italic">{label}</span>
          {sublabel && <span className="text-[clamp(9px,7.5cqw,12px)] font-bold text-white/90">{sublabel}</span>}
        </span>
      )}

      <span className="race absolute top-[4%] right-[7.5%] z-40 bg-gradient-to-b from-white via-white to-white/75 bg-clip-text text-[25cqw] leading-none font-black text-transparent not-italic tabular-nums drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
        {score}
      </span>

      <span className="absolute top-[30%] right-[7.5%] z-40 origin-top-right scale-[0.82] @[140px]:scale-100">
        <TierBadge tier={tier} size="sm" />
      </span>

      <div className="absolute inset-x-[10%] bottom-[14%] z-10 h-[58%]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            className="card-photo-mask size-full object-cover object-top drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
          />
        ) : (
          <DriverSilhouette />
        )}
      </div>

      <div aria-hidden className="card-fade absolute inset-x-0 bottom-0 z-20 h-[42%]" />
      <CardOverlay tierId={tier.id} compact />

      <span className="race card-surname absolute inset-x-0 bottom-[6%] z-40 block bg-gradient-to-b from-white via-white to-white/80 bg-clip-text text-center leading-none font-black text-transparent uppercase not-italic drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]">
        {surname}
      </span>
    </article>
  );

  return href ? (
    <Link href={href} className="block">
      {face}
    </Link>
  ) : (
    face
  );
}
