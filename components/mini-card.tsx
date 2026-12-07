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
import { TierBadge } from "./tier-badge";
import { liveryFill } from "./livery";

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

/** A carta pequena: para o grid de pilotos e a galeria de cada vendedor. */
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
      <span aria-hidden className="race card-ghost absolute top-[18%] -right-[8%] -z-10 text-[80cqw] leading-[0.8]">
        {seller.raceNumber}
      </span>
      {label && (
        <span className="absolute top-[6%] left-[8%] z-30 flex flex-col text-white uppercase [text-shadow:0_1px_6px_rgb(0_0_0/0.5)]">
          <span className="race text-base leading-none not-italic">{label}</span>
          {sublabel && <span className="text-xs font-bold">{sublabel}</span>}
        </span>
      )}
      <span className="race absolute top-[3%] right-[7%] z-30 text-[27cqw] leading-none font-black text-white not-italic tabular-nums [text-shadow:0_3px_14px_rgb(0_0_0/0.35)]">
        {score}
      </span>
      <span className="absolute top-[30%] right-[7%] z-30">
        <TierBadge tier={tierForScore(score)} size="sm" />
      </span>
      <div className="absolute inset-x-[10%] bottom-[14%] z-10 h-[58%]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="card-photo-mask size-full object-cover object-top" />
        ) : (
          <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full" aria-hidden>
            <g fill="var(--color-night)" opacity={0.85}>
              <ellipse cx={100} cy={78} rx={36} ry={44} />
              <rect x={86} y={112} width={28} height={24} />
              <path d="M14 240 C18 168 52 140 100 136 C148 140 182 168 186 240 Z" />
            </g>
          </svg>
        )}
      </div>
      <div aria-hidden className="card-fade absolute inset-x-0 bottom-0 z-20 h-[38%]" />
      <span className="race card-surname absolute inset-x-0 bottom-[5%] z-30 block text-center leading-none font-black text-white uppercase not-italic">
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
