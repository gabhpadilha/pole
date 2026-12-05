import { GpTabs } from "@/components/gp-tabs";
import { CARD_MONTH, getCardPosition, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { sellers } from "@/lib/data";
import { gpName } from "@/lib/format";
import { DriverGrid } from "./_components/driver-grid";

export const metadata = { title: "Pilotos · Pole" };

export default function DriversPage() {
  const drivers = sellers.map((seller) => ({
    seller,
    position: getCardPosition(seller.id),
    numbers: getSellerNumbers(seller.id),
  }));

  return (
    <div className="flex flex-col gap-4">
      <GpTabs />
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Pilotos</h1>
        <p className="text-base text-muted">As cartas da equipe, da maior nota para a menor. Cartas do {gpName(CARD_MONTH)}.</p>
      </header>
      <DriverGrid drivers={drivers} defaults={getDefaultSettings()} />
    </div>
  );
}
