import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getCardMonth, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { requireManager } from "@/lib/current-seller";
import { gpName } from "@/lib/format";
import { getStandings } from "@/lib/standings";
import { getCurrentMonth, isGpClosed } from "@/lib/store";
import { CloseGp } from "./_components/close-gp";

export const metadata = { title: "Encerrar o GP · Pole" };

export default function CloseGpPage() {
  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/gestao"
        className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted"
      >
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Gestão
      </Link>
      <Suspense fallback={<div className="chamfer h-64 animate-pulse bg-surface-1" />}>
        <CloseGpContent />
      </Suspense>
    </div>
  );
}

/** O gerente encerra o GP do mês que passou e revela o pódio para a equipe. */
async function CloseGpContent() {
  await requireManager();
  const month = getCardMonth();
  if (!month) {
    return (
      <>
        <header className="flex flex-col gap-1">
          <p className="text-sm font-medium text-muted">Só para o gerente</p>
          <h1 className="race text-3xl leading-tight">Encerrar o GP</h1>
        </header>
        <p className="chamfer-sm bg-surface-1 p-4 text-sm text-muted">
          O {gpName(getCurrentMonth())} ainda está correndo. No dia 1º do mês que vem, ele termina e você encerra aqui.
        </p>
      </>
    );
  }
  const race = getStandings(month, "score");
  const cars = getStandings(month, "cars").reduce((sum, row) => sum + row.value, 0);
  const ranking = race.map((row) => ({
    position: row.position,
    seller: row.seller,
    score: row.value,
    numbers: getSellerNumbers(row.seller.id, month),
  }));

  return (
    <CloseGp
      month={month}
      nextMonth={getCurrentMonth()}
      isClosed={isGpClosed(month)}
      carsSold={cars}
      ranking={ranking}
      defaults={getDefaultSettings()}
    />
  );
}
