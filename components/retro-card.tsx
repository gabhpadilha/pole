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
import { liveryFill, liveryTextFill } from "./livery";

type RetroCardProps = {
  seller: Seller;
  /** Números de todos os GPs fechados: a carta mostra a nota geral (média das notas do mês). */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
  /** Só para a prévia do Estúdio: força a nota para mostrar outro tier. */
  previewScore?: number;
};

/** Silhueta no lugar da foto, até o vendedor mandar a dele. */
function Silhouette() {
  return (
    <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full" aria-hidden>
      <g fill="#05060a" opacity={0.9}>
        <ellipse cx={100} cy={78} rx={36} ry={44} />
        <rect x={86} y={112} width={28} height={24} />
        <path d="M14 240 C18 168 52 140 100 136 C148 140 182 168 186 240 Z" />
      </g>
      <path d="M64 146 L82 240 M136 146 L118 240" stroke="var(--livery)" strokeWidth={7} />
    </svg>
  );
}

/** Rebite de canto da placa de alumínio (Pista) e do troféu (Elite). */
function Rivet({ className }: { className: string }) {
  return <span aria-hidden className={`retro-rivet absolute z-50 size-[2.6cqw] rounded-full ${className}`} />;
}

/**
 * A carta do piloto no tema Stock Car anos 90 / VHS.
 * - O tier é o material da carta: Rua vinil gasto, Pista alumínio rebitado, Elite cromo e ouro.
 * - A cor do piloto vai nas faixas da pintura, no número de porta e na faixa de para-brisa.
 * - Por cima, a textura de fita: linhas de varredura e o texto da tela do videocassete.
 */
export function RetroCard({ seller, numbers, defaults, previewScore }: RetroCardProps) {
  const { settings } = useScoreSettings(defaults);
  const photo = useLocalValue(photoKey(seller.id));
  const livery = useDriverLivery(seller.id, seller.livery);
  const { overall, stats } = averageScore(numbers, settings);
  const score = previewScore ?? displayScore(overall);
  const tier = tierForScore(score);
  const pillars = pillarScores(stats, settings.weights);

  const [firstName = "", ...rest] = seller.name.split(" ");
  const surname = rest.at(-1) ?? firstName;
  const style = {
    "--livery": liveryFill(livery),
    "--on-livery": liveryTextFill(livery),
    "--len": Math.max(5, surname.length),
  } as CSSProperties;

  return (
    <article
      style={style}
      data-tier={tier.id}
      aria-label={`Carta de ${seller.name}: nota geral ${score}, tier ${tier.name}`}
      className="@container retro-card relative isolate aspect-[5/8.3] w-full rounded-[22px] p-[4.5%]"
    >
      {tier.id !== "rua" && (
        <>
          <Rivet className="top-[1.6%] left-[2.6%]" />
          <Rivet className="top-[1.6%] right-[2.6%]" />
          <Rivet className="bottom-[1.6%] left-[2.6%]" />
          <Rivet className="right-[2.6%] bottom-[1.6%]" />
        </>
      )}

      <div className="retro-window relative size-full overflow-hidden rounded-[14px]">
        {tier.id !== "rua" && <div aria-hidden className="retro-checker absolute inset-x-0 top-0 h-[2.4%]" />}

        {/* As faixas da pintura, de baixo para cima, atrás do piloto. */}
        <div aria-hidden className="retro-swoosh absolute top-[44%] -left-[30%] h-[26%] w-[160%] -rotate-[24deg]" />

        <span
          aria-hidden
          className="race absolute top-[5%] left-[5%] z-40 flex h-[17cqw] min-w-[27cqw] -rotate-6 items-center justify-center rounded-[3cqw] bg-white px-[2.5cqw] text-[15cqw] leading-none text-night tabular-nums shadow-[0_0_0_0.8cqw_var(--livery),0_6px_14px_rgb(0_0_0/0.5)]"
        >
          {seller.raceNumber}
        </span>

        <div className="absolute top-[2.5%] right-[5%] z-40 flex flex-col items-end">
          <span className="race retro-rgb block text-[25cqw] leading-[0.9] text-white tabular-nums">{score}</span>
          <TierBadge tier={tier} size="sm" />
        </div>

        <dl className="absolute top-[31%] right-[4%] z-40 flex w-[19cqw] flex-col gap-[1.6cqw]">
          {pillars.map(({ key, short, name, score: pillarScore }) => (
            <div
              key={key}
              title={name}
              className="flex -skew-x-10 flex-col items-center rounded-[1.4cqw] border-2 border-white bg-night/90 py-[1cqw] shadow-[0_3px_8px_rgb(0_0_0/0.45)]"
            >
              <dt className="text-xs leading-none font-bold tracking-wide text-white/80 uppercase">{short}</dt>
              <dd className="race text-[7.5cqw] leading-tight text-white tabular-nums">{displayScore(pillarScore)}</dd>
            </div>
          ))}
        </dl>

        <div className="absolute right-[20%] bottom-[19%] left-[4%] z-10 h-[60%]">
          {photo ? (
            // A foto mora no aparelho (data URL): o otimizador de imagem do Next não se aplica.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="card-photo-mask size-full object-cover object-top" />
          ) : (
            <Silhouette />
          )}
        </div>

        <h2 className="absolute inset-x-0 bottom-[8.5%] z-40">
          <span className="relative z-10 block translate-y-[3cqw] pl-[7%] -rotate-6 font-script text-[12cqw] leading-none text-gold [text-shadow:0_2px_8px_rgb(0_0_0/0.6)]">
            {firstName}
          </span>
          <span className="retro-banner race block py-[1.5cqw] text-center leading-[0.95] uppercase">{surname}</span>
        </h2>

        <p className="retro-osd absolute inset-x-[5%] bottom-[2.2%] z-40 flex items-center justify-between font-mono text-xs leading-none text-white uppercase">
          <span>▶ Geral</span>
          <span>Média de {numbers.length} GPs</span>
        </p>

        <div aria-hidden className="retro-tape pointer-events-none absolute inset-0 z-50" />
      </div>
    </article>
  );
}
