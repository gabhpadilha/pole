import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { liveryClass } from "@/components/livery";
import { PositionChip } from "@/components/position-chip";
import { Stat } from "@/components/stat";
import { TrophyCard } from "@/components/trophy-card";
import { CURRENT_MONTH, getSeller, months } from "@/lib/data";
import { formatMoney, formatMoneyShort, gpName, monthName, pluralize } from "@/lib/format";
import { getCareer, getSellerIds } from "@/lib/trophies";

export function generateStaticParams() {
  return getSellerIds().map((id) => ({ id }));
}

export default function SellerPage({ params }: PageProps<"/vendedores/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-surface-1" />}>
      <SellerProfile params={params} />
    </Suspense>
  );
}

async function SellerProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = getSeller(id);
  if (!seller) notFound();

  const career = getCareer(seller.id);
  const current = career.months.find((line) => line.isCurrent);

  return (
    <div className="flex flex-col gap-6 pt-1">
      <Link
        href="/"
        className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted"
      >
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar ao GP
      </Link>

      <section className="relative flex items-end gap-4 overflow-hidden rounded-lg bg-surface-1 p-4 shadow-panel">
        <span
          className={`race flex h-24 min-w-24 shrink-0 items-center justify-center rounded-lg px-3 text-6xl leading-none ${liveryClass(
            seller.livery,
          )}`}
        >
          {seller.raceNumber}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="race text-2xl leading-tight">{seller.name}</h1>
          <p className="text-sm text-muted">Na pista desde {monthName(months[0]).toLowerCase()} de 2026</p>
          {current && (
            <dl className="flex flex-col gap-1.5 pt-1 text-sm font-medium">
              <div className="flex items-center gap-2">
                <PositionChip position={current.positions.cars} />
                <dt>em carros</dt>
              </div>
              <div className="flex items-center gap-2">
                <PositionChip position={current.positions.accessories} />
                <dt>em acessórios</dt>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Carros vendidos" value={String(career.totalCars)} hint="Desde o 1º GP" />
        <Stat label="Acessórios" value={formatMoneyShort(career.totalAccessories)} hint="Desde o 1º GP" />
        <Stat label="Vitórias" value={String(career.wins)} hint="GPs vencidos" />
        <Stat label="Pódios" value={String(career.podiums)} hint="Top 3, vitórias incluídas" />
      </section>

      {(career.bestCars || career.bestAccessories) && (
        <section className="flex flex-col gap-3">
          <h2 className="race text-xl">Volta mais rápida</h2>
          <ul className="flex flex-col gap-2 text-base">
            {career.bestCars && (
              <li className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <span className="text-muted">Melhor mês em carros</span>
                <span className="font-semibold tabular-nums">
                  {pluralize(career.bestCars.value, "carro", "carros")} em {monthName(career.bestCars.month).toLowerCase()}
                </span>
              </li>
            )}
            {career.bestAccessories && (
              <li className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <span className="text-muted">Melhor mês em acessórios</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney(career.bestAccessories.value)} em{" "}
                  {monthName(career.bestAccessories.month).toLowerCase()}
                </span>
              </li>
            )}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="race text-xl">Galeria de troféus</h2>
        {career.trophies.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3">
            {career.trophies.map((trophy) => (
              <TrophyCard key={`${trophy.kind}-${trophy.race}-${trophy.month}`} trophy={trophy} />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg bg-surface-1 p-4 text-base text-muted">
            Nenhum pódio ainda. O primeiro troféu entra aqui assim que ele terminar um GP no top 3.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="race text-xl">GP a GP</h2>
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              <th className="py-2 font-medium">GP</th>
              <th className="py-2 text-right font-medium">Carros</th>
              <th className="py-2 text-right font-medium">Acessórios</th>
            </tr>
          </thead>
          <tbody>
            {career.months.map((line) => (
              <tr key={line.month} className="border-b border-line">
                <td className="py-2.5 font-medium">
                  {monthName(line.month)}
                  {line.month === CURRENT_MONTH && <span className="text-muted"> · em andamento</span>}
                </td>
                <td className="py-2.5 text-right">
                  {line.cars} <span className="text-muted">P{line.positions.cars}</span>
                </td>
                <td className="py-2.5 text-right">
                  {formatMoneyShort(line.accessories)}{" "}
                  <span className="text-muted">P{line.positions.accessories}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sr-only">{gpName(CURRENT_MONTH)} ainda em andamento.</p>
      </section>
    </div>
  );
}
