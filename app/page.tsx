import { CURRENT_MONTH, DEMO_TODAY } from "@/lib/data";
import { gpName } from "@/lib/format";
import { getStandings } from "@/lib/standings";
import { GpBoard } from "./_components/gp-board";

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return { day: today.getDate(), lastDay, left: lastDay - today.getDate() };
}

export default function GpPage() {
  const { day, lastDay, left } = daysLeft(DEMO_TODAY);
  const standings = {
    cars: getStandings(CURRENT_MONTH, "cars", { withGains: true }),
    accessories: getStandings(CURRENT_MONTH, "accessories", { withGains: true }),
  };
  const leaderCars = standings.cars[0];
  const second = standings.cars[1];

  return (
    <div className="flex flex-col gap-5 pt-2">
      <section className="flex flex-col gap-1 px-1">
        <p className="text-sm font-medium text-muted tabular-nums">
          Dia {day} de {lastDay} · faltam {left} dias para a bandeirada
        </p>
        <h1 className="race text-4xl leading-tight">{gpName(CURRENT_MONTH)}</h1>
        {leaderCars && second && (
          <p className="text-base text-ink">
            <span className="font-semibold">{leaderCars.seller.name}</span>
            {leaderCars.gained > 0
              ? ` ultrapassou ${second.seller.name} e assumiu a P1.`
              : ` segue na P1, ${second.seller.name} vem logo atrás.`}
          </p>
        )}
      </section>

      <GpBoard standings={standings} />
    </div>
  );
}
