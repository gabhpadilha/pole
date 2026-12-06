import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import {
  CARD_MONTH,
  getDefaultSettings,
  getSellerNumbers,
} from "@/lib/card-data";
import { CURRENT_MONTH } from "@/lib/data";
import { getStandings } from "@/lib/standings";
import { CloseGp } from "./_components/close-gp";

export const metadata = { title: "Encerrar o GP · Pole" };

/** O gerente encerra o GP do mês que passou e revela o pódio para a equipe. */
export default function CloseGpPage() {
  const month = CARD_MONTH;
  const race = getStandings(month, "score");
  const cars = getStandings(month, "cars").reduce(
    (sum, row) => sum + row.value,
    0,
  );
  const ranking = race.map((row) => ({
    position: row.position,
    seller: row.seller,
    score: row.value,
    numbers: getSellerNumbers(row.seller.id, month),
  }));

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/gestao"
        className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted"
      >
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Gestão
      </Link>
      <CloseGp
        month={month}
        nextMonth={CURRENT_MONTH}
        carsSold={cars}
        ranking={ranking}
        defaults={getDefaultSettings()}
      />
    </div>
  );
}
