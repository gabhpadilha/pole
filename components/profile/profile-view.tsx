import type { ReactNode } from "react";
import { BadgeRoom } from "@/components/badge-room";
import { CollectionCount } from "@/components/profile/collection-count";
import { FramedCard } from "@/components/profile/framed-card";
import { MiniCard } from "@/components/mini-card";
import { SellerCard } from "@/components/seller-card";
import { getBadges } from "@/lib/badges";
import { CARD_MONTH, getAllMonthsNumbers, getCardHistory, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { type Seller, sellers } from "@/lib/data";
import { gpName, monthName } from "@/lib/format";
import { closedMonths, getCareer } from "@/lib/trophies";
import { SEASON_CARS } from "@/lib/event-cars";
import { HistoryTable } from "./history-table";
import { ScoreStatement } from "./score-statement";
import { StatsSummary } from "./stats-summary";

type ProfileViewProps = {
  seller: Seller;
  /** Embaixo da carta: no Eu, a foto; no perfil de um colega, nada. */
  cardActions?: ReactNode;
  /** No pé da página: no Eu, os atalhos de conta. */
  footer?: ReactNode;
};

/**
 * O perfil do piloto, igual para o Eu e para os colegas: a carta com os
 * números da carreira e, rolando, o último GP, os troféus, os GPs e as cartas.
 * Uma coluna só, do mais importante para o menos, sem abas.
 */
export function ProfileView({ seller, cardActions, footer }: ProfileViewProps) {
  const defaults = getDefaultSettings();
  const history = getCardHistory(seller.id);
  const numbers = getAllMonthsNumbers(seller.id);
  const career = getCareer(seller.id);
  const badges = getBadges(seller.id);
  const earned = badges.filter((status) => status.times > 0).length;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section aria-label={`Carta de ${seller.name}`} className="flex flex-col gap-4 lg:sticky lg:top-8 lg:col-span-5">
        <div className="mx-auto w-full max-w-[20rem]">
          <FramedCard seller={seller} numbers={numbers} defaults={defaults}>
            <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          <CareerNumber label="Vitórias" value={career.wins} />
          <CareerNumber label="Pódios" value={career.podiums} />
          <CareerNumber label="Carros" value={<CollectionCount sellerId={seller.id} total={SEASON_CARS} />} />
        </dl>
        <ScoreStatement
          firstName={seller.name.split(" ")[0]}
          months={closedMonths.map((month, index) => ({ month, label: `${gpName(month)} de ${month.slice(0, 4)}`, numbers: numbers[index] }))}
          defaults={defaults}
        />
        {cardActions}
      </section>

      <div className="flex flex-col gap-8 lg:col-span-7">
        <div className="flex flex-col gap-6">
          <StatsSummary
            history={history}
            storeNumbers={sellers.map((item) => getSellerNumbers(item.id, CARD_MONTH))}
            defaults={defaults}
          />
        </div>

        <section aria-labelledby="trophies-title" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 id="trophies-title" className="race text-lg uppercase">
              Troféus
            </h2>
            <span className="text-sm text-muted tabular-nums">
              {earned} de {badges.length}
            </span>
          </div>
          <BadgeRoom badges={badges} />
        </section>

        <HistoryTable career={career} />

        <section aria-labelledby="cards-title" className="flex flex-col gap-3">
          <h2 id="cards-title" className="race text-lg uppercase">
            Cartas de cada GP
          </h2>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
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

        {footer}
      </div>
    </div>
  );
}

function CareerNumber({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="chamfer-sm flex flex-col items-center gap-1 bg-surface-1 py-3">
      <dd className="race text-2xl leading-none tabular-nums">{value}</dd>
      <dt className="text-xs text-muted">{label}</dt>
    </div>
  );
}
