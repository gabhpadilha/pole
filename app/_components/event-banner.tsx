import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LATEST_EVENT, SEASON_CARS } from "@/lib/event-cars";

/** Arte do Gemini: as 3 lendárias numa maquete de pista molhada à noite, céu escuro em cima. */
const ART = "/eventos/t90/banner-lendarias.webp";

/** Cromado de abertura de TV: claro em cima, uma linha escura no meio e reflexo embaixo. */
const CHROME =
  "bg-[linear-gradient(180deg,#ffffff_0%,#dfe5ee_38%,#59647a_50%,#f2f5f9_58%,#a9b3c4_100%)] bg-clip-text text-transparent";

/**
 * Banner do evento do mês no slider do Início: a arte das lendárias ocupa o slide
 * inteiro; por cima, o título cromado com o borrão vermelho e azul da fita VHS, o
 * texto no céu escuro e o botão no asfalto.
 */
export function EventBanner() {
  // "Temporada 90": a palavra em cima e o número grande, cromado.
  const [, word = LATEST_EVENT, number = ""] = /^(.*?)\s*(\d+)?$/.exec(LATEST_EVENT) ?? [];

  return (
    <article className="chamfer relative isolate flex min-h-[26rem] w-full flex-col overflow-hidden bg-night">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ART} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[50%_75%]" />
      {/* Escurece o céu atrás do título e o asfalto atrás do botão. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(7_8_11/0.55)_0%,transparent_40%,transparent_78%,rgb(7_8_11/0.6)_100%)]"
      />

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
        <h2 className="race-retro flex flex-col leading-none">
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
        <p className="mt-1 max-w-[20ch] text-sm font-medium text-ink [text-shadow:0_1px_8px_rgb(0_0_0/0.95)]">
          As 3 lendárias chegaram. São {SEASON_CARS} carros para colecionar.
        </p>
      </header>

      <footer className="mt-auto px-4 pb-4">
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
