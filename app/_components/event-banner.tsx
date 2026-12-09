import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EVENT_CARS, LATEST_EVENT, SEASON_CARS, eventCarImage } from "@/lib/event-cars";

/** As lendárias na vitrine, da esquerda para a direita. */
const LINEUP = ["gt-marinho", "gt-flecha", "gt-sol"];

/** Cromado de abertura de TV: claro em cima, uma linha escura no meio e reflexo embaixo. */
const CHROME =
  "bg-[linear-gradient(180deg,#ffffff_0%,#dfe5ee_38%,#59647a_50%,#f2f5f9_58%,#a9b3c4_100%)] bg-clip-text text-transparent";

/**
 * Banner do evento do mês no slider do Início: as lendárias de coleção numa vitrine
 * escura, cada uma sob o seu foco, com o reflexo no piso brilhante (as fotos dos
 * carros são de estúdio, então o fundo também é), e o título cromado com o borrão
 * vermelho e azul da fita VHS.
 */
export function EventBanner() {
  const lineup = LINEUP.map((id) => EVENT_CARS.find((car) => car.id === id)).filter((car) => car !== undefined);
  // "Temporada 90": a palavra em cima e o número grande, cromado.
  const [, word = LATEST_EVENT, number = ""] = /^(.*?)\s*(\d+)?$/.exec(LATEST_EVENT) ?? [];

  return (
    <article className="chamfer relative isolate flex min-h-[25rem] w-full flex-col overflow-hidden bg-night">
      {/* Parede da vitrine: azul-noite em cima, apagando até o piso. */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#0d1426_0%,#090c14_55%,#07080b_100%)]" />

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
        <p className="mt-1 max-w-[20ch] text-sm font-medium text-ink/90 ">
          As 3 lendárias chegaram. São {SEASON_CARS} carros para colecionar.
        </p>
      </header>

      {/* A vitrine: um foco por carro, o piso brilhante e o reflexo. */}
      <div aria-hidden className="relative mt-auto grid h-36 grid-cols-3 items-end px-5 pb-4">
        <div className="absolute inset-x-0 top-[74%] -z-10 h-64 border-t border-white/10 bg-[linear-gradient(180deg,#151925_0%,#0a0c12_45%,#07080b_100%)]" />
        {lineup.map((car) => (
          <div key={car.id} className="relative flex justify-center">
            <span className="absolute bottom-[38%] left-1/2 -z-10 h-[44rem] w-[170%] -translate-x-1/2 bg-[linear-gradient(180deg,transparent_45%,rgb(255_244_226/0.09))] [clip-path:polygon(47%_0,53%_0,100%_100%,0_100%)]" />
            <span className="absolute -bottom-2 left-1/2 -z-10 h-7 w-[125%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_244_226/0.22),transparent)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={eventCarImage(car, "34")} alt="" className="relative w-[112%] max-w-none drop-shadow-[0_6px_5px_rgb(0_0_0/0.8)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={eventCarImage(car, "34")}
              alt=""
              className="absolute top-[92%] left-1/2 -z-10 w-[112%] max-w-none -translate-x-1/2 -scale-y-100 opacity-20 [mask-image:linear-gradient(to_top,black,transparent_60%)]"
            />
          </div>
        ))}
      </div>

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
