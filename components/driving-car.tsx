import type { CSSProperties } from "react";
import { ArrivalVideo } from "@/components/arrival-video";
import { CAR_ART, arrivalVideo, carImage } from "@/lib/car-art";
import type { Rarity } from "@/lib/skins";

/** Surgir da comum e da rara. */
const APPEAR_MS = 650;

const ms = (value: number): string => `${Math.round(value)}ms`;

type DrivingCarProps = {
  rarity: Rarity;
  /** Quando o carro entra, em ms depois do começo da cena. */
  delay: number;
  /** Movimento reduzido: o carro já parado, sem animação. */
  reduced: boolean;
  className?: string;
  /** Vista de lado de um carro de evento: surge parada, no lugar do carro da raridade. */
  carSrc?: string;
  /** Vídeo de chegada do carro de evento (lendária): toca no lugar da imagem parada. */
  arrival?: { src: string; poster: string; aspect: number; ms: number };
};

/**
 * O carro de lado na abertura do pacote.
 * Épica e lendária: o vídeo do Gemini, com o carro chegando rolando.
 * Comum e rara: a imagem parada surge num clarão, sem andar (decisão do dono em 2026-12-08).
 */
export function DrivingCar({ rarity, delay, reduced, className = "", carSrc, arrival }: DrivingCarProps) {
  const art = CAR_ART[rarity];
  const src = carSrc ?? carImage(rarity, "lado");
  const anim = (value: string): string | undefined => (reduced ? undefined : value);

  if (arrival) {
    return (
      <div className={`relative ${className}`}>
        <div className="origin-bottom" style={{ animation: anim(`car-idle 1.6s ease-in-out infinite ${ms(delay + arrival.ms)}`) }}>
          <ArrivalVideo src={arrival.src} poster={arrival.poster} aspect={arrival.aspect} delay={delay} reduced={reduced} />
        </div>
      </div>
    );
  }

  if (art.arrivalAspect && !carSrc) {
    // Vídeo do Gemini, com a sombra real no chão: o carro chega rolando de verdade;
    // depois fica ligado, balançando.
    const video = arrivalVideo(rarity);
    return (
      <div className={`relative ${className}`}>
        <div className="origin-bottom" style={{ animation: anim(`car-idle 1.6s ease-in-out infinite ${ms(delay + (art.arrivalMs ?? 2000))}`) }}>
          <ArrivalVideo src={video.src} poster={video.poster} aspect={art.arrivalAspect} delay={delay} reduced={reduced} />
        </div>
      </div>
    );
  }

  // Comum e rara: sem andar. A imagem parada do carro surge num clarão, com a sombra no chão.
  return (
    <div className={`relative ${className}`} style={carSrc ? undefined : ({ aspectRatio: art.sideAspect } as CSSProperties)}>
      <div
        aria-hidden
        className="absolute inset-x-[4%] bottom-[-4%] h-[16%] rounded-[50%] bg-black/70 blur-md"
        style={{ animation: anim(`car-shadow-in ${ms(APPEAR_MS)} ease-out both ${ms(delay)}`) }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className={carSrc ? "relative block w-full" : "absolute inset-0 size-full"}
        style={{ animation: anim(`car-appear ${ms(APPEAR_MS)} cubic-bezier(.2,.9,.3,1.2) both ${ms(delay)}`) }}
      />
    </div>
  );
}
