import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BadgeRoom } from "@/components/badge-room";
import { PositionChip } from "@/components/position-chip";
import { Stat } from "@/components/stat";
import { SellerCard } from "@/components/seller-card";
import { getBadges } from "@/lib/badges";
import { CARD_MONTH, getCardPosition, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { CURRENT_MONTH, getSeller } from "@/lib/data";
import { formatMoney, formatMoneyShort, gpName, monthName, pluralize } from "@/lib/format";
import { getCareer, getSellerIds } from "@/lib/trophies";
import { PhotoPicker } from "./_components/photo-picker";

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

  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar ao GP
      </Link>

      <section className="-mt-3 flex flex-col gap-3">
        <SellerCard
          seller={seller}
          position={getCardPosition(seller.id)}
          gpLabel={gpName(CARD_MONTH)}
          numbers={getSellerNumbers(seller.id)}
          defaults={getDefaultSettings()}
        />
        <PhotoPicker sellerId={seller.id} />
        <Link
          href="/regras"
          className="flex h-11 items-center justify-center gap-1 text-sm font-semibold text-muted underline underline-offset-4"
        >
          Como sai a nota
        </Link>
      </section>

      {current && (
        <section className="chamfer-sm flex flex-col gap-2 bg-surface-1 p-3">
          <h2 className="text-sm font-semibold text-muted">{gpName(CURRENT_MONTH)}, em andamento</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <PositionChip position={current.positions.cars} />
              <dt>em carros</dt>
            </div>
            <div className="flex items-center gap-2">
              <PositionChip position={current.positions.accessories} />
              <dt>em acessórios</dt>
            </div>
          </dl>
        </section>
      )}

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
