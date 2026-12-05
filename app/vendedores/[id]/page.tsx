import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BadgeRoom } from "@/components/badge-room";
import { liveryClass, liveryFill } from "@/components/livery";
import { PositionChip } from "@/components/position-chip";
import { Stat } from "@/components/stat";
import { TopCar } from "@/components/top-car";
import { getBadges } from "@/lib/badges";
import { CURRENT_MONTH, getSeller } from "@/lib/data";
import { formatMoney, formatMoneyShort, monthName, pluralize } from "@/lib/format";
import { getCareer, getSellerIds } from "@/lib/trophies";

export function generateStaticParams() {
  return getSellerIds().map((id) => ({ id }));
}

export default function SellerPage({ params }: PageProps<"/vendedores/[id]">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <SellerProfile params={params} />
    </Suspense>
  );
}

async function SellerProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = getSeller(id);
  if (!seller) notFound();

  const career = getCareer(seller.id);
  const badges = getBadges(seller.id);
  const earnedCount = badges.filter((status) => status.times > 0).length;
  const current = career.months.find((line) => line.isCurrent);
  const paint = liveryFill(seller.livery);

  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar ao GP
      </Link>

      {/* Garagem: o carro do piloto sob a luz da própria cor */}
      <section className="chamfer relative -mt-3 overflow-hidden bg-surface-1">
        <span
          aria-hidden
          className={`absolute top-0 -right-10 h-full w-24 -skew-x-[20deg] opacity-90 ${liveryClass(seller.livery)}`}
        />
        <span
          aria-hidden
          className={`absolute top-0 right-16 h-full w-4 -skew-x-[20deg] opacity-60 ${liveryClass(seller.livery)}`}
        />
        <div className="relative flex items-center gap-2 p-4 pb-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="race text-7xl leading-[0.8]" style={{ color: paint }}>
              {seller.raceNumber}
            </span>
            <h1 className="race mt-2 text-2xl leading-tight">{seller.name}</h1>
          </div>
          <svg viewBox="-60 -40 120 80" className="h-28 w-40 shrink-0" aria-hidden>
            <defs>
              <filter id="garage-glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            <ellipse rx={46} ry={26} fill={paint} opacity={0.6} filter="url(#garage-glow)" />
            <g transform="rotate(90) scale(2.2)">
              <TopCar livery={seller.livery} />
            </g>
          </svg>
        </div>
        {current && (
          <dl className="relative grid grid-cols-2 gap-2 border-t border-line p-4 pt-3 text-sm font-medium">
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
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="race text-xl">Sala de troféus</h2>
          <span className="text-sm text-muted tabular-nums">
            {earnedCount} de {badges.length} insígnias
          </span>
        </div>
        <BadgeRoom badges={badges} />
      </section>

      <section className="grid grid-cols-2 gap-2">
        <Stat label="Carros na carreira" value={String(career.totalCars)} />
        <Stat label="Acessórios na carreira" value={formatMoneyShort(career.totalAccessories)} />
        <Stat label="Vitórias" value={String(career.wins)} />
        <Stat label="Pódios" value={String(career.podiums)} />
      </section>

      {(career.bestCars || career.bestAccessories) && (
        <section className="flex flex-col gap-3">
          <h2 className="race text-xl">Volta mais rápida</h2>
          <ul className="flex flex-col gap-2 text-base">
            {career.bestCars && (
              <li className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <span className="text-muted">Melhor mês em carros</span>
                <span className="font-semibold tabular-nums">
                  {pluralize(career.bestCars.value, "carro", "carros")} em{" "}
                  {monthName(career.bestCars.month).toLowerCase()}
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
                  {line.month === CURRENT_MONTH && <span className="text-muted"> (em andamento)</span>}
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
      </section>
    </div>
  );
}
