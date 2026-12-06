import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CardSummary } from "@/components/card-summary";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { gpName } from "@/lib/format";
import { closedMonths, getCareer } from "@/lib/trophies";
import { ProfileTabs } from "./profile-tabs";
import { ScoreStatement } from "./score-statement";

type ProfileHeaderProps = {
  seller: Seller;
  active: "stats" | "garage";
  /** Carros conquistados, para o contador da aba Garagem. */
  carCount: number;
};

/** O topo das duas abas do vendedor: voltar, a carta com o resumo e as abas. */
export function ProfileHeader({ seller, active, carCount }: ProfileHeaderProps) {
  const career = getCareer(seller.id);
  const numbers = getAllMonthsNumbers(seller.id);
  const defaults = getDefaultSettings();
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
        numbers={numbers}
        defaults={defaults}
        stats={[
          { label: "Vitórias", value: String(career.wins), detail: "em GPs" },
          { label: "Pódios", value: String(career.podiums), detail: "no total" },
          { label: "GPs", value: String(races), detail: "encerrados" },
        ]}
        actions={
          <ScoreStatement
            firstName={seller.name.split(" ")[0]}
            months={closedMonths.map((month, index) => ({ month, label: `${gpName(month)} de ${month.slice(0, 4)}`, numbers: numbers[index] }))}
            defaults={defaults}
          />
        }
      />
      <ProfileTabs sellerId={seller.id} carCount={carCount} active={active} />
    </div>
  );
}
