import { Stat } from "@/components/stat";
import type { CardMonth } from "@/lib/card-data";
import { formatMoney, formatMoneyShort, monthName, pluralize } from "@/lib/format";
import type { Race } from "@/lib/standings";
import type { Career } from "@/lib/trophies";

type SalesPanelProps = {
  career: Career;
  history: CardMonth[];
  /** Retorno do banco nos financiamentos, somado nos GPs encerrados. */
  financeReturn: number;
};

const RACE_NAMES: Record<Race, string> = { score: "Nota do mês", cars: "Carros", accessories: "Acessórios" };

/** Vendas: totais da carreira, médias por GP, as posições (vitória e pódio só na nota do mês) e os melhores meses. */
export function SalesPanel({ career, history, financeReturn }: SalesPanelProps) {
  const closed = history.map((card) => card.numbers);
  const cars = closed.reduce((sum, item) => sum + item.cars, 0);
  const accessories = closed.reduce((sum, item) => sum + item.accessories, 0);
  const withAccessories = closed.reduce((sum, item) => sum + item.carsWithAccessories, 0);
  const financedCars = closed.reduce((sum, item) => sum + item.carsFinanced, 0);
  const carsRevenue = closed.reduce((sum, item) => sum + item.carsRevenue, 0);
  const races = closed.length || 1;

  const raceLines = (["score", "cars", "accessories"] as const).map((race) => {
    const positions = career.months.filter((line) => !line.isCurrent).map((line) => line.positions[race]);
    const trophies = career.trophies.filter((trophy) => trophy.race === race && trophy.kind !== "store-record");
    return {
      race,
      wins: trophies.filter((trophy) => trophy.kind === "win").length,
      podiums: trophies.length,
      best: positions.length ? Math.min(...positions) : 0,
      average: positions.length ? positions.reduce((sum, value) => sum + value, 0) / positions.length : 0,
    };
  });

  return (
    <>
      <section aria-labelledby="totals-title" className="flex flex-col gap-3">
        <h3 id="totals-title" className="race text-lg uppercase">
          Na carreira
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Carros vendidos" value={String(career.totalCars)} hint="com o GP em andamento" />
          <Stat label="Em acessórios" value={formatMoneyShort(career.totalAccessories)} hint="com o GP em andamento" />
          <Stat label="Carros por GP" value={(cars / races).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} hint="média dos encerrados" />
          <Stat label="Ticket médio do carro" value={formatMoneyShort(cars ? carsRevenue / cars : 0)} hint="valor médio vendido" />
          <Stat label="Acessório por carro" value={formatMoney(cars ? accessories / cars : 0)} hint="ticket médio" />
          <Stat label="Saem com acessório" value={`${Math.round(cars ? (withAccessories / cars) * 100 : 0)}%`} hint="dos carros vendidos" />
          <Stat label="Financiados (F&I)" value={`${Math.round(cars ? (financedCars / cars) * 100 : 0)}%`} hint="dos carros vendidos" />
          <Stat label="Retorno de F&I" value={formatMoneyShort(financeReturn)} hint="nos GPs encerrados" />
          <Stat
            label="Recordes da loja"
            value={String(career.trophies.filter((trophy) => trophy.kind === "store-record").length)}
            hint="de pé hoje"
          />
        </div>
      </section>

      <section aria-labelledby="races-title" className="flex flex-col gap-3">
        <h3 id="races-title" className="race text-lg uppercase">
          Posições no GP
        </h3>
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              <th className="py-2 font-medium">Corrida</th>
              <th className="py-2 text-right font-medium">Vitórias</th>
              <th className="py-2 text-right font-medium">Pódios</th>
              <th className="py-2 text-right font-medium">Melhor</th>
              <th className="py-2 text-right font-medium">Média</th>
            </tr>
          </thead>
          <tbody>
            {raceLines.map((line) => (
              <tr key={line.race} className="border-b border-line">
                <td className="py-2.5 font-medium">{RACE_NAMES[line.race]}</td>
                <td className="py-2.5 text-right">{line.race === "score" ? line.wins : "–"}</td>
                <td className="py-2.5 text-right">{line.race === "score" ? line.podiums : "–"}</td>
                <td className="py-2.5 text-right">{line.best ? `P${line.best}` : "–"}</td>
                <td className="py-2.5 text-right">
                  {line.average ? `P${line.average.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}` : "–"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {(career.bestCars || career.bestAccessories) && (
        <section aria-labelledby="best-title" className="flex flex-col gap-3">
          <h3 id="best-title" className="race text-lg uppercase">
            Volta mais rápida
          </h3>
          <ul className="flex flex-col gap-2">
            {career.bestCars && (
              <li className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <span className="text-muted">Melhor mês em carros</span>
                <span className="text-right font-semibold tabular-nums">
                  {pluralize(career.bestCars.value, "carro", "carros")} em {monthName(career.bestCars.month).toLowerCase()}
                </span>
              </li>
            )}
            {career.bestAccessories && (
              <li className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <span className="text-muted">Melhor mês em acessórios</span>
                <span className="text-right font-semibold tabular-nums">
                  {formatMoney(career.bestAccessories.value)} em {monthName(career.bestAccessories.month).toLowerCase()}
                </span>
              </li>
            )}
          </ul>
        </section>
      )}
    </>
  );
}
