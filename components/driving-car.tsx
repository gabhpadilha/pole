import type { CSSProperties } from "react";
import { ArrivalVideo } from "@/components/arrival-video";
import { CAR_ART, arrivalVideo, carImage, wheelImage } from "@/lib/car-art";
import type { Rarity } from "@/lib/skins";

const DRIVE_MS = 1200;
/** Duração do vídeo de chegada (3,6 s em `video.py`). */
const ARRIVAL_MS = 3600;

const ms = (value: number): string => `${Math.round(value)}ms`;

type DrivingCarProps = {
  rarity: Rarity;
  /** Cor do piloto em hex. */
  paint: string;
  /** Quando o carro entra, em ms depois do começo da cena. */
  delay: number;
  /** Movimento reduzido: o carro já parado, sem animação. */
  reduced: boolean;
  className?: string;
};

/**
 * O carro chegando de lado: entra pela direita com borrão de velocidade e linhas de vento,
 * as rodas giram e desaceleram junto, ele freia (o bico abaixa e volta), solta poeira
 * atrás e fica ligado, balançando de leve. Só `transform`, `opacity` e um filtro fixo.
 */
export function DrivingCar({ rarity, paint, delay, reduced, className = "" }: DrivingCarProps) {
  const art = CAR_ART[rarity];
  const src = carImage(rarity, "lado", paint);
  const stopAt = delay + DRIVE_MS;
  const anim = (value: string): string | undefined => (reduced ? undefined : value);

  if (art.arrivalAspect) {
    // Vídeo do Gemini: o carro chega rolando de verdade; depois fica ligado, balançando.
    const video = arrivalVideo(rarity, paint);
    return (
      <div className={`relative ${className}`}>
        <div aria-hidden className="absolute inset-x-[8%] bottom-[2%] h-[12%] rounded-[50%] bg-black/60 blur-md" style={{ opacity: reduced ? 1 : 0, animation: anim(`car-sharp-in 1.4s linear both ${ms(delay + 600)}`) }} />
        <div className="origin-bottom" style={{ animation: anim(`car-idle 1.6s ease-in-out infinite ${ms(delay + ARRIVAL_MS)}`) }}>
          <ArrivalVideo src={video.src} poster={video.poster} aspect={art.arrivalAspect} delay={delay} reduced={reduced} />
        </div>
      </div>
    );
  }

  const wheel = (index: 0 | 1, extra: string) => {
    const { x, y, d } = art.wheels[index];
    return (
      <span
        key={`${index}${extra}`}
        aria-hidden
        className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${x}%`, top: `${y}%`, width: `${d}%` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wheelImage(rarity, index)}
          alt=""
          className="size-full"
          style={{ animation: anim(`car-spin ${ms(DRIVE_MS)} cubic-bezier(.12,.7,.25,1) both ${ms(delay)}`) }}
        />
      </span>
    );
  };

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: art.sideAspect } as CSSProperties}>
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id="car-hblur" x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation="18 0" />
        </filter>
      </svg>

      {/* Sombra no chão: chega junto com o carro. */}
      <div
        aria-hidden
        className="absolute inset-x-[4%] bottom-[-4%] h-[16%] rounded-[50%] bg-black/70 blur-md"
        style={{ animation: anim(`car-drive ${ms(DRIVE_MS)} cubic-bezier(.12,.7,.25,1) both ${ms(delay)}`) }}
      />

      {/* Linhas de vento, só enquanto ele anda. */}
      {!reduced &&
        [18, 38, 58].map((top, index) => (
          <span
            key={top}
            aria-hidden
            className="absolute right-[-30%] h-0.5 w-[70%] rounded-full bg-gradient-to-r from-white/70 to-transparent opacity-0"
            style={{ top: `${top}%`, animation: `car-lines .55s ease-out both ${ms(delay + 250 + index * 90)}` }}
          />
        ))}

      {/* Poeira atrás da roda traseira na freada. */}
      {!reduced &&
        [0, 1, 2].map((index) => (
          <span
            key={index}
            aria-hidden
            className="absolute aspect-square w-[18%] rounded-full opacity-0"
            style={{
              left: `${art.wheels[1].x - 4 + index * 5}%`,
              bottom: `${-6 + index * 3}%`,
              background: "radial-gradient(closest-side, rgba(200,205,215,.55), transparent)",
              animation: `car-puff 1.1s ease-out both ${ms(stopAt - 350 + index * 80)}`,
            }}
          />
        ))}

      <div className="absolute inset-0" style={{ animation: anim(`car-drive ${ms(DRIVE_MS)} cubic-bezier(.12,.7,.25,1) both ${ms(delay)}`) }}>
        <div
          className="absolute inset-0 origin-bottom"
          style={{ animation: anim(`car-brake .7s ease-out both ${ms(stopAt - 250)}, car-idle 1.6s ease-in-out infinite ${ms(stopAt + 500)}`) }}
        >
          {!reduced && (
            // Cópia borrada na horizontal: some quando o carro para.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              aria-hidden
              className="absolute inset-0 size-full"
              style={{ filter: "url(#car-hblur)", animation: `car-blur-out ${ms(DRIVE_MS)} linear both ${ms(delay)}` }}
            />
          )}
          <div className="absolute inset-0" style={{ animation: anim(`car-sharp-in ${ms(DRIVE_MS)} linear both ${ms(delay)}`) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="absolute inset-0 size-full" />
            {wheel(0, "")}
            {wheel(1, "")}
          </div>
        </div>
      </div>
    </div>
  );
}
