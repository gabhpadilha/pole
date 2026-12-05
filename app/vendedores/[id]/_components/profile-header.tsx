import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CardSummary } from "@/components/card-summary";
import { CARD_MONTH, getCardPosition, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { gpName, monthName } from "@/lib/format";
import { closedMonths, getCareer } from "@/lib/trophies";
import { ProfileTabs } from "./profile-tabs";

type ProfileHeaderProps = {
  seller: Seller;
  active: "stats" | "garage";
  /** Carros conquistados, para o contador da aba Garagem. */
  carCount: number;
};

/** O topo das duas abas do vendedor: voltar, a carta com o resumo e as abas. */
export function ProfileHeader({ seller, active, carCount }: ProfileHeaderProps) {
  const career = getCareer(seller.id);
  const races = closedMonths.filter((month) => career.months.some((line) => line.month === month)).length;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/pilotos" className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Pilotos
      </Link>
      <CardSummary
        seller={seller}
        kicker="Carta"
        numbers={getSellerNumbers(seller.id)}
        defaults={getDefaultSettings()}
        cardLabel={monthName(CARD_MONTH).slice(0, 3)}
        cardPosition={getCardPosition(seller.id)}
        cardGpName={gpName(CARD_MONTH)}
        stats={[
          { label: "Vitórias", value: String(career.wins), detail: "em GPs" },
          { label: "Pódios", value: String(career.podiums), detail: "no total" },
          { label: "GPs", value: String(races), detail: "encerrados" },
        ]}
      />
      <ProfileTabs sellerId={seller.id} carCount={carCount} active={active} />
    </div>
  );
}
