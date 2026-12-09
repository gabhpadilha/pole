import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EVENT_CARS, LATEST_EVENT, SEASON_CARS, eventCarImage } from "@/lib/event-cars";

/** As lendárias em fila na diagonal, de trás para a frente: posição e tamanho de cada uma. */
const FORMATION = [
  { id: "gt-marinho", className: "right-[1%] bottom-[50%] w-[44%] brightness-[0.8]" },
  { id: "gt-flecha", className: "right-[3%] bottom-[33%] w-[57%] brightness-90" },
  { id: "gt-sol", className: "left-[-3%] bottom-[15%] w-[74%]" },
];

/** Cromado de abertura de TV: claro em cima, uma linha escura no meio e reflexo embaixo. */
const CHROME =
  "bg-[linear-gradient(180deg,#ffffff_0%,#dfe5ee_38%,#59647a_50%,#f2f5f9_58%,#a9b3c4_100%)] bg-clip-text text-transparent";

/**
 * Banner do evento do mês no slider do Início, como a abertura de uma transmissão
 * de corrida gravada em VHS: pista molhada à noite, as lendárias em formação e o
 * título cromado com o borrão vermelho e azul da fita.
 */
export function EventBanner() {
  const lineup = FORMATION.map((spot) => {
    const car = EVENT_CARS.find((c) => c.id === spot.id);
    return car ? { ...spot, car } : null;
  }).filter((spot) => spot !== null);
  const front = lineup.at(-1);
  // "Temporada 90": a palavra em cima e o número grande, cromado.
  const [, word = LATEST_EVENT, number = ""] = /^(.*?)\s*(\d+)?$/.exec(LATEST_EVENT) ?? [];

  return (
    <article className="chamfer relative isolate flex min-h-[25rem] w-full flex-col justify-between overflow-hidden bg-night">
      {/* Pista molhada sob os refletores (o fundo da carta do GT Marinho). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/cartas/t90/gt-marinho-fundo.webp"
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-[50%_78%] opacity-70"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#07080b_0%,rgb(7_8_11/0.55)_34%,transparent_52%,rgb(7_8_11/0.35)_74%,#07080b_100%)]"
      />

      {/* As lendárias, com o reflexo da da frente no asfalto molhado. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {front && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={eventCarImage(front.car, "34")}
            alt=""
            className="absolute bottom-[-4%] left-[-3%] w-[74%] -scale-y-100 opacity-25 blur-[1px] [mask-image:linear-gradient(to_top,black,transparent_55%)]"
          />
        )}
        {lineup.map((spot) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={spot.id}
            src={eventCarImage(spot.car, "34")}
            alt=""
            className={`absolute drop-shadow-[0_14px_12px_rgb(0_0_0/0.75)] ${spot.className}`}
          />
        ))}
      </div>

      {/* Linhas da fita por cima de tudo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.04)_0_1px,transparent_1px_3px)]"
      />

      <header className="flex flex-col items-start gap-1 px-4 pt-4">
        <span className="flex items-center gap-1.5 rounded-full bg-night/80 px-2.5 py-1 text-xs font-semibold">
          <span aria-hidden className="size-2 animate-pulse rounded-full bg-kerb-red motion-reduce:animate-none" />
          Evento do mês
        </span>
        <h2 className="race flex flex-col leading-none">
          <span className="text-[1.75rem] tracking-wide">{word}</span>
          <span className="relative -mt-1 text-[6.5rem] leading-[0.85] tabular-nums">
            <span aria-hidden className="absolute top-0 left-[-3px] text-kerb-red/70 mix-blend-screen">
              {number}
            </span>
            <span aria-hidden className="absolute top-0 left-[3px] text-[#2a9dff]/60 mix-blend-screen">
              {number}
            </span>
            <span className={`relative ${CHROME}`}>{number}</span>
          </span>
        </h2>
        <p className="mt-1 max-w-[20ch] text-sm font-medium text-ink/90 [text-shadow:0_1px_6px_rgb(0_0_0/0.9)]">
          As 3 lendárias chegaram. São {SEASON_CARS} carros para colecionar.
        </p>
      </header>

      <footer className="px-4 pb-4">
        <Link
          href="/box"
          className="flex h-11 items-center justify-center gap-1 rounded-xl bg-kerb-red text-sm font-semibold text-on-red transition-colors hover:bg-kerb-red/85"
        >
          Abrir pacotes no Box
          <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
        </Link>
      </footer>
    </article>
  );
}
