import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { formatMoney, gpName, pluralize } from "@/lib/format";
import { type Race, getStandings } from "@/lib/standings";
import { TRACK, trackPath } from "@/lib/track";
import { closedMonths } from "@/lib/trophies";
import { PodiumPoster } from "./_components/podium-poster";
import { ShareButton } from "./_components/share-button";

export function generateStaticParams() {
  return closedMonths.map((month) => ({ month }));
}

export default function GpPage({ params }: PageProps<"/historico/[month]">) {
  return (
    <Suspense fallback={<div className="chamfer aspect-[4/5] animate-pulse bg-surface-1" />}>
      <GpResult params={params} />
    </Suspense>
  );
}

const RACES: { race: Race; title: string; format: (value: number) => string }[] = [
  { race: "score", title: "Nota do mês", format: (value) => `nota ${value}` },
  { race: "cars", title: "Carros", format: (value) => pluralize(value, "carro", "carros") },
  { race: "accessories", title: "Acessórios", format: formatMoney },
];

async function GpResult({ params }: { params: Promise<{ month: string }> }) {
  const { month } = await params;
  if (!closedMonths.some((closed) => closed === month)) notFound();

  const label = gpName(month);
  const winner = getStandings(month, "score")[0];
  if (!winner) notFound();

  return (
    <div className="flex flex-col gap-5">
      <Link href="/historico" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar ao histórico
      </Link>

      <section className="-mt-3 flex flex-col gap-3">
        <h1 className="race text-3xl leading-tight">{label}</h1>
        <PodiumPoster
          seller={winner.seller}
          numbers={getSellerNumbers(winner.seller.id, month)}
          defaults={getDefaultSettings()}
          gpLabel={label}
          circuit={trackPath()}
          circuitViewBox={`0 0 ${TRACK.width} ${TRACK.height}`}
          result={`nota ${winner.value}`}
        />
        <ShareButton title={`${winner.seller.name} é P1 no ${label}`} />
      </section>

      {RACES.map(({ race, title, format }) => (
        <section key={race} className="flex flex-col gap-2">
          <h2 className="race text-xl">{title}</h2>
          <ol className="flex flex-col gap-1.5">
            {getStandings(month, race).map((row) => (
              <li key={row.seller.id}>
                <Link
                  href={`/vendedores/${row.seller.id}`}
                  className="chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-3"
                >
                  <PositionChip position={row.position} />
                  <span className="min-w-0 flex-1 truncate font-semibold">{row.seller.name}</span>
                  <span className="text-sm text-muted tabular-nums">{format(row.value)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
