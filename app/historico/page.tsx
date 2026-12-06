import { GpTabs } from "@/components/gp-tabs";
import Link from "next/link";
import { Crown } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { formatMoney, formatMoneyShort, gpName, monthName, pluralize } from "@/lib/format";
import type { StandingRow } from "@/lib/standings";
import { getGpHistory, getStoreRecords } from "@/lib/trophies";

function Podium({
  title,
  rows,
  format,
}: {
  title: string;
  rows: StandingRow[];
  format: (value: number) => string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-muted">{title}</h3>
      <ol className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.seller.id}>
            <Link href={`/vendedores/${row.seller.id}`} className="flex items-center gap-2">
              <PositionChip position={row.position} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {row.seller.name.split(" ")[0]}
                </span>
                <span className="block text-xs text-muted tabular-nums">{format(row.value)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HistoryPage() {
  const history = getGpHistory();
  const records = getStoreRecords();

  return (
    <div className="flex flex-col gap-6 pt-2">
      <GpTabs />
      <section className="flex flex-col gap-1 px-1">
        <h1 className="race text-4xl leading-tight">Histórico</h1>
        <p className="text-base text-muted">Todos os GPs encerrados, com o pódio de cada corrida.</p>
      </section>

      <section className="relative overflow-hidden rounded-lg bg-surface-1 p-4 pt-5 shadow-panel">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Crown className="size-5 text-gold" strokeWidth={1.5} aria-hidden />
          Recordes da loja
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-4">
          {records.cars && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted">Carros em um mês</dt>
              <dd className="race text-2xl leading-none tabular-nums">{records.cars.value}</dd>
              <dd className="text-sm">
                {records.cars.seller.name}, {monthName(records.cars.month).toLowerCase()}
              </dd>
            </div>
          )}
          {records.accessories && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted">Acessórios em um mês</dt>
              <dd className="race whitespace-nowrap text-2xl leading-none tabular-nums">
                {formatMoneyShort(records.accessories.value)}
              </dd>
              <dd className="text-sm">
                {records.accessories.seller.name}, {monthName(records.accessories.month).toLowerCase()}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <ol className="flex flex-col gap-4">
        {history.map((gp) => (
          <li key={gp.month} className="rounded-lg bg-surface-1 p-4 shadow-panel">
            <div className="flex items-center justify-between gap-2">
              <h2 className="race text-xl">{gpName(gp.month)}</h2>
              <Link
                href={`/historico/${gp.month}`}
                className="flex h-11 -skew-x-10 items-center rounded-sm bg-kerb-red px-3 text-sm font-semibold text-on-red"
              >
                <span className="skew-x-10">Ver pódio</span>
              </Link>
            </div>
            <div className="mt-3">
              <Podium title="Nota do mês" rows={gp.podium.score} format={(value) => `nota ${value}`} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Podium
                title="Carros"
                rows={gp.podium.cars}
                format={(value) => pluralize(value, "carro", "carros")}
              />
              <Podium title="Acessórios" rows={gp.podium.accessories} format={formatMoney} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
