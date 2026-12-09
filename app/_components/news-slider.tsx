import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCardMonth } from "@/lib/card-data";
import { LATEST_EVENT } from "@/lib/event-cars";
import { formatScore, gpName, monthName, pluralize } from "@/lib/format";
import { type StandingRow, getStandings } from "@/lib/standings";
import { getStoreRecords } from "@/lib/trophies";
import { EventBanner } from "./event-banner";
import { NewsCarousel } from "./news-carousel";

/** Moldura dos slides: o palco com a arte em cima, texto e um botão embaixo. */
function Slide({ stage, title, text, href, cta }: { stage: ReactNode; title: string; text: string; href: string; cta: string }) {
  return (
    <article className="chamfer flex w-full flex-col overflow-hidden bg-surface-1">
      <div className="relative h-48 overflow-hidden">{stage}</div>
      <div className="flex flex-1 flex-col gap-1 px-4 pt-4">
        <h2 className="race text-2xl leading-tight">{title}</h2>
        <p className="max-w-prose text-sm text-muted">{text}</p>
      </div>
      <Link
        href={href}
        className="m-4 mt-4 flex h-11 items-center justify-center gap-1 rounded-xl bg-surface-2 text-sm font-semibold transition-colors hover:bg-line"
      >
        {cta}
        <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
      </Link>
    </article>
  );
}

/** Asfalto com as linhas da fita VHS: o fundo dos palcos. */
function Asphalt({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#2a2f3b,#0c0e13_70%)]">
      {children}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_3px)]"
      />
    </div>
  );
}

const PODIUM_ORDER = [1, 0, 2] as const;
const STEP_HEIGHT = ["h-16", "h-11", "h-8"];
const STEP_COLOR = ["bg-gold", "bg-silver", "bg-bronze"];

/** Pódio do último GP: 2º, 1º e 3º lado a lado. */
function PodiumStage({ podium }: { podium: StandingRow[] }) {
  return (
    <Asphalt>
      <div className="absolute inset-x-4 bottom-0 grid grid-cols-3 items-end gap-2">
        {PODIUM_ORDER.map((place) => {
          const row = podium[place];
          if (!row) return <span key={place} />;
          return (
            <div key={place} className="flex min-w-0 flex-col items-center gap-1.5">
              <span className="w-full truncate text-center text-sm font-semibold">{row.seller.name.split(" ")[0]}</span>
              <span className="text-xs text-muted tabular-nums">{formatScore(row.value)}</span>
              <span
                className={`race flex w-full items-start justify-center pt-1 text-xl text-night ${STEP_HEIGHT[place]} ${STEP_COLOR[place]}`}
              >
                {place + 1}
              </span>
            </div>
          );
        })}
      </div>
    </Asphalt>
  );
}

/** Recorde da loja: o número grande, com a bandeira quadriculada atrás. */
function RecordStage({ value, name }: { value: number; name: string }) {
  return (
    <Asphalt>
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 w-1/2 opacity-15 [background:repeating-conic-gradient(#fff_0_25%,transparent_0_50%)_0_0/24px_24px] [mask-image:linear-gradient(to_left,black,transparent)]"
      />
      <div className="absolute inset-0 flex flex-col justify-center px-5">
        <span className="race text-8xl leading-none text-gain tabular-nums">{value}</span>
        <span className="text-sm font-semibold">carros num mês · {name}</span>
      </div>
    </Asphalt>
  );
}

/**
 * Novidades do Início, como o slider do Cancha Club: a campanha do mês primeiro,
 * depois o pódio do último GP e o recorde da loja.
 */
export function NewsSlider() {
  const cardMonth = getCardMonth();
  const podium = cardMonth ? getStandings(cardMonth, "score").slice(0, 3) : [];
  const record = getStoreRecords().cars;

  const slides = [
    {
      key: "campanha",
      title: LATEST_EVENT,
      content: <EventBanner />,
    },
    ...(cardMonth && podium[0]
      ? [
          {
            key: "podio",
            title: `Pódio do ${gpName(cardMonth)}`,
            content: (
              <Slide
                stage={<PodiumStage podium={podium} />}
                title={`${podium[0].seller.name.split(" ")[0]} venceu o ${gpName(cardMonth)}`}
                text={`Nota ${formatScore(podium[0].value)} no mês. Veja como ficou o pódio.`}
                href={`/historico/${cardMonth}`}
                cta="Ver o pódio"
              />
            ),
          },
        ]
      : []),
    ...(record && record.value > 0
      ? [
          {
            key: "recorde",
            title: "Recorde da loja",
            content: (
              <Slide
                stage={<RecordStage value={record.value} name={record.seller.name.split(" ")[0]} />}
                title="Recorde da loja"
                text={`${record.seller.name} vendeu ${pluralize(record.value, "carro", "carros")} em ${monthName(record.month).toLowerCase()}. Quem passa?`}
                href="/historico"
                cta="Ver o histórico"
              />
            ),
          },
        ]
      : []),
  ];

  return <NewsCarousel label="Novidades" slides={slides} />;
}
