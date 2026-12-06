import { GpTabs } from "@/components/gp-tabs";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { sellers } from "@/lib/data";
import { DriverGrid } from "./_components/driver-grid";

export const metadata = { title: "Pilotos · Pole" };

export default function DriversPage() {
  const drivers = sellers.map((seller) => ({
    seller,
    numbers: getAllMonthsNumbers(seller.id),
  }));

  return (
    <div className="flex flex-col gap-4">
      <GpTabs />
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Pilotos</h1>
        <p className="text-base text-muted">As cartas da equipe, da maior nota geral para a menor. A nota geral é a média das notas de todos os GPs.</p>
      </header>
      <DriverGrid drivers={drivers} defaults={getDefaultSettings()} />
    </div>
  );
}
