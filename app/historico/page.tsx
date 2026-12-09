import Link from "next/link";
import { ChevronLeft, Crown } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { formatScore, gpName, monthName } from "@/lib/format";
import type { StandingRow } from "@/lib/standings";
import { Suspense } from "react";
import { loadStore } from "@/lib/store";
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
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <History />
    </Suspense>
  );
}

async function History() {
  await loadStore();
  const history = getGpHistory();
  const records = getStoreRecords();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link href="/gp" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
          <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
          Corrida
        </Link>
        <h1 className="race text-4xl leading-tight">GPs anteriores</h1>
      </div>

      {history.length === 0 && (
        <p className="chamfer-sm bg-surface-1 p-4 text-sm text-muted">
          Nenhum GP terminou ainda. O primeiro pódio aparece aqui no começo do mês que vem.
        </p>
      )}

      {(records.cars?.value ?? 0) > 0 && (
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
              <dd className="race text-2xl leading-none tabular-nums">
                {(records.accessories.value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
                <span className="ml-1 font-sans text-sm font-semibold not-italic">mil reais</span>
              </dd>
              <dd className="text-sm">
                {records.accessories.seller.name}, {monthName(records.accessories.month).toLowerCase()}
              </dd>
            </div>
          )}
        </dl>
      </section>
      )}

      <ol className="flex flex-col gap-4">
        {history.map((gp) => (
          <li key={gp.month} className="rounded-lg bg-surface-1 p-4 shadow-panel">
            <div className="flex items-center justify-between gap-2">
              <h2 className="race text-xl">{gpName(gp.month)}</h2>
              <Link
                href={`/historico/${gp.month}`}
                className="flex h-11 shrink-0 -skew-x-10 items-center rounded-sm bg-kerb-red px-3 text-sm font-semibold whitespace-nowrap text-on-red"
              >
                <span className="skew-x-10">Ver pódio</span>
              </Link>
            </div>
            <div className="mt-3">
              <Podium title="Pódio" rows={gp.podium.score} format={(value) => `nota ${formatScore(value)}`} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
