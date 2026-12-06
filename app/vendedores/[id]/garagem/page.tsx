import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BadgeRoom } from "@/components/badge-room";
import { MiniCard } from "@/components/mini-card";
import { getBadges } from "@/lib/badges";
import { getCardHistory, getDefaultSettings, getDeliveredCount } from "@/lib/card-data";
import { getSeller } from "@/lib/data";
import { monthName } from "@/lib/format";
import { getSellerIds } from "@/lib/trophies";
import { ProfileHeader } from "../_components/profile-header";
import { Conquests } from "./_components/conquests";

export function generateStaticParams() {
  return getSellerIds().map((id) => ({ id }));
}

export default function SellerGaragePage({ params }: PageProps<"/vendedores/[id]/garagem">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <SellerGarage params={params} />
    </Suspense>
  );
}

/** Aba Garagem: as conquistas do vendedor (carros, insígnias e cartas), como a Coleção do Cancha. */
async function SellerGarage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = getSeller(id);
  if (!seller) notFound();
  const defaults = getDefaultSettings();
  const history = getCardHistory(seller.id);
  const badges = getBadges(seller.id);
  const earned = badges.filter((status) => status.times > 0).length;

  return (
    <div className="flex flex-col gap-6">
      <ProfileHeader seller={seller} active="garage" carCount={getDeliveredCount(seller.id)} />

      <Conquests seller={seller} history={history} defaults={defaults} badgeCount={earned} />

      <section aria-labelledby="trophies-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="trophies-title" className="race text-lg uppercase">
            Sala de troféus
          </h2>
          <span className="text-sm text-muted tabular-nums">
            {earned} de {badges.length} insígnias
          </span>
        </div>
        <BadgeRoom badges={badges} />
      </section>

      <section aria-labelledby="cards-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="cards-title" className="race text-lg uppercase">
            Galeria de cartas
          </h2>
          <span className="text-sm text-muted">uma por GP</span>
        </div>
        <ul className="grid grid-cols-3 gap-2">
          {history.map((card) => (
            <li key={card.month}>
              <MiniCard
                seller={seller}
                numbers={[card.numbers]}
                defaults={defaults}
                label={monthName(card.month).slice(0, 3)}
                sublabel={`P${card.position}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
