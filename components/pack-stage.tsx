"use client";

import { useEffect, useRef } from "react";
import { CardBack } from "@/components/card-back";
import { DrivingCar } from "@/components/driving-car";
import { CarCard } from "@/components/car-card";
import { PackCover } from "@/components/pack-cover";
import { RARITY_STYLE } from "@/components/rarity-tag";
import type { Seller } from "@/lib/types";
import type { Pack, RevealItem } from "@/lib/economy";
import { eventCarArrival, eventCarForFrame, eventCarImage } from "@/lib/event-cars";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";
import { RARITIES, RARITY_RGB, type Rarity } from "@/lib/skins";

/** De quem é a carta que aparece no pacote. */
export type CardOwner = { seller: Seller; numbers: SellerNumbers[]; defaults: ScoreSettings };

/** Quando a carta gira, em ms depois do começo (a lendária segura mais). */
const FLIP_AT: Record<Rarity, number> = { comum: 2800, rara: 3000, epica: 3150, lendaria: 3500 };

const SHAKE_AT = 450;
const TEAR_AT = 1300;
const RISE_AT = 1500;
const RISE_MS = 900;
const HALF_TURN_MS = 260;
const CARD_SIZE = 200;

const ms = (value: number): string => `${Math.round(value)}ms`;

type PackStageProps = {
  pack: Pack;
  /** A moldura mais rara do pacote: é a que gira. */
  item: RevealItem;
  /** A carta sai inteira, com os números do piloto. */
  owner: CardOwner;
  /** Movimento reduzido: o resultado direto, sem animação. */
  reduced: boolean;
  /** Chamado quando a moldura e os textos já estão na tela (o pai mostra os botões). */
  onReady: () => void;
};

/**
 * A abertura do pacote (ideia do `pack-stage.tsx` do Cancha Club, que usa vídeo; aqui é tudo em código): o pacote balança,
 * a tampa rasga e voa, a luz da raridade estoura, a carta sobe de costas (o verso já mostra a cor da raridade) e gira
 * mostrando a carta inteira. O carro da raridade chega andando e para na frente da carta. Só `transform` e `opacity`.
 */
export function PackStage({ pack, item, owner, reduced, onReady }: PackStageProps) {
  const { frame, duplicate, refund } = item;
  const rarity = frame.rarity;
  const car = eventCarForFrame(frame.id);
  const rgb = RARITY_RGB[rarity];
  const color = RARITY_STYLE[rarity].text;
  const label = RARITIES[rarity].label;
  const flipOut = FLIP_AT[rarity];
  const flipIn = flipOut + HALF_TURN_MS;
  const textAt = flipIn + HALF_TURN_MS + 250;
  const anim = (value: string): string | undefined => (reduced ? undefined : value);

  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // Os botões aparecem quando a moldura e os textos já estão na tela.
  useEffect(() => {
    if (reduced) {
      onReadyRef.current();
      return;
    }
    const timer = window.setTimeout(() => onReadyRef.current(), textAt + 1200);
    return () => window.clearTimeout(timer);
  }, [reduced, textAt]);

  return (
    <div
      className="floodlight absolute inset-0 overflow-hidden text-ink"
      style={rarity === "lendaria" && !reduced ? { animation: `pk-quake .1s linear 6 both ${ms(TEAR_AT)}` } : undefined}
    >
      {/* O pacote: flutua, balança, e a tampa rasga e voa. */}
      {!reduced && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[54%] max-w-[230px]" style={{ animation: "pk-float 3.2s ease-in-out infinite" }}>
            <div className="relative" style={{ animation: `pk-shake .5s linear 3 both ${ms(SHAKE_AT)}` }}>
              <div style={{ animation: `pk-body-out .7s ease-in both ${ms(TEAR_AT + 120)}` }}>
                <PackCover pack={pack} part="body" className="w-full" />
              </div>
              <div className="absolute inset-0" style={{ animation: `pk-cap-off .65s cubic-bezier(.3,.6,.4,1) both ${ms(TEAR_AT)}` }}>
                <PackCover pack={pack} part="cap" className="w-full" />
              </div>
              {/* A luz saindo pela emenda. */}
              <div
                aria-hidden
                className="absolute inset-x-[-6%] h-1 rounded-full"
                style={{
                  top: "14.4%",
                  background: `rgb(${rgb})`,
                  boxShadow: `0 0 24px 8px rgba(${rgb},.8)`,
                  opacity: 0,
                  animation: `pk-seam .7s ease-out both ${ms(TEAR_AT - 60)}`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Estouro de luz da raridade e um clarão curto saindo do pacote (sem lavar a tela). */}
      {!reduced && (
        <>
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
            style={{
              background: `radial-gradient(closest-side, rgba(${rgb},.9), rgba(${rgb},.35) 55%, transparent)`,
              animation: `pk-burst .9s ease-out both ${ms(TEAR_AT + 80)}`,
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0"
            style={{
              background: `radial-gradient(circle at 50% 46%, rgba(255,255,255,.85), rgba(${rgb},.45) 22%, transparent 58%)`,
              animation: `pk-flash .45s ease-out both ${ms(TEAR_AT + 60)}`,
            }}
          />
        </>
      )}

      {/* Luz da raridade atrás da carta, depois do giro. */}
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 aspect-square w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: `radial-gradient(closest-side, rgba(${rgb},.34), rgba(${rgb},.08) 60%, transparent)`,
          opacity: reduced ? 0.8 : 0,
          animation: anim(`pk-glow .9s ease-out both ${ms(flipIn)}`),
        }}
      />

      {/* A carta: sobe de costas e gira mostrando a moldura. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div style={{ animation: anim(`pk-rise ${ms(RISE_MS)} cubic-bezier(.16,.84,.24,1) both ${ms(RISE_AT)}`) }}>
          <div style={{ animation: anim(`pk-hover 3.6s ease-in-out infinite ${ms(RISE_AT + RISE_MS)}`) }}>
            <div className="relative" style={{ width: CARD_SIZE, aspectRatio: "5 / 8.3", perspective: "1100px" }}>
              {!reduced && (
                <div className="absolute inset-0" style={{ animation: `pk-back-half ${ms(HALF_TURN_MS)} ease-in both ${ms(flipOut)}` }}>
                  <CardBack rarity={rarity} size={CARD_SIZE} />
                  <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ borderRadius: Math.round(CARD_SIZE * 0.1) }}>
                    {/* Expectativa antes de virar: a borda respira na cor da raridade e um reflexo passa. */}
                    <div className="absolute inset-0 rounded-[inherit]" style={{ boxShadow: `inset 0 0 26px rgba(${rgb},.6)`, animation: "pk-breathe 1.1s ease-in-out infinite" }} />
                    <div
                      className="absolute inset-y-0 left-0 w-[26%]"
                      style={{
                        background: "linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent)",
                        animation: `pk-sheen .9s ease-in-out both ${ms(flipOut - 900)}`,
                      }}
                    />
                  </div>
                </div>
              )}
              <div
                className="absolute inset-0"
                style={{ animation: anim(`pk-front-half ${ms(HALF_TURN_MS + 140)} cubic-bezier(.2,.8,.3,1.2) both ${ms(flipIn)}`), opacity: reduced ? 1 : 0 }}
              >
                <CarCard
                  seller={owner.seller}
                  numbers={owner.numbers}
                  defaults={owner.defaults}
                  frame={frame}
                  carName={car?.name ?? frame.name}
                  car={car}
                  hideCar
                  designOnly
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* O carro da raridade chega andando e para na frente da carta, que surge atrás dele. */}
      <div className="absolute inset-x-0 top-[calc(50%+96px)] flex justify-center">
        <DrivingCar
          rarity={rarity}
          carSrc={car ? eventCarImage(car, "lado") : undefined}
          arrival={car ? eventCarArrival(car) : undefined}
          delay={TEAR_AT + 150}
          reduced={reduced}
          className="w-[94%] max-w-[400px]"
        />
      </div>

      {/* Raridade e nome, acima da carta. */}
      <div className="absolute inset-x-0 top-[max(7%,calc(env(safe-area-inset-top)+12px))] flex flex-col items-center gap-2 px-6 text-center">
        <div className="flex items-center gap-3" style={{ opacity: reduced ? 1 : 0, animation: anim(`pk-up .6s ease-out both ${ms(textAt)}`) }}>
          <span className="h-px w-9" style={{ background: `linear-gradient(90deg, transparent, ${color})` }} />
          <span
            className="race text-[22px] leading-none tracking-[0.3em] uppercase"
            style={{ color, textShadow: `0 0 18px rgba(${rgb},.7)`, animation: anim(`pk-track 1.1s cubic-bezier(.2,.8,.2,1) both ${ms(textAt)}`) }}
          >
            {label}
          </span>
          <span className="h-px w-9" style={{ background: `linear-gradient(270deg, transparent, ${color})` }} />
        </div>
        <div className="race text-3xl leading-none" style={{ opacity: reduced ? 1 : 0, animation: anim(`pk-up .6s ease-out both ${ms(textAt + 300)}`) }}>
          {frame.name}
        </div>
        {frame.stamp && (
          <div className="text-xs text-muted" style={{ opacity: reduced ? 1 : 0, animation: anim(`pk-up .6s ease-out both ${ms(textAt + 450)}`) }}>
            {frame.stamp}
          </div>
        )}
        {/* Nova ou repetida, embaixo do nome (embaixo da carta fica o carro). */}
        <div className="flex justify-center pt-1" style={{ opacity: reduced ? 1 : 0, animation: anim(`pk-up .6s ease-out both ${ms(textAt + 600)}`) }}>
          <span
            className="rounded-full border px-3 py-1 text-sm font-semibold"
            style={
              duplicate
                ? { borderColor: `rgba(${rgb},.45)`, background: `rgba(${rgb},.12)`, color }
                : { borderColor: "rgba(61,214,140,.5)", background: "rgba(61,214,140,.12)", color: "#3dd68c" }
            }
          >
            {duplicate ? `Repetida · vira +${refund} fichas` : "Nova na coleção!"}
          </span>
        </div>
      </div>

    </div>
  );
}
