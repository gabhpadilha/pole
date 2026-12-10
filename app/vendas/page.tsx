import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CirclePlus, FileSpreadsheet, Lock, PenLine, Upload } from "lucide-react";
import { requireManager } from "@/lib/current-seller";
import { formatMoney, gpName, pluralize } from "@/lib/format";
import { type SaleRecord, importBatches, loadSales } from "@/lib/sales";
import { getCurrentMonth, getMonths, getSellers, isGpClosed } from "@/lib/store";
import { SalesFilters } from "./_components/sales-filters";
import { ImportBatches } from "./_components/import-batches";
import { dayLabel, stamp } from "./_components/when";

export const metadata = { title: "Vendas · Pole" };

/** O histórico de vendas do gerente: tudo o que foi lançado, por mês, com filtros, para achar e corrigir. */
export default function SalesPage({ searchParams }: PageProps<"/vendas">) {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/gestao" className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Vendas</h1>
        <p className="text-sm text-muted">Tudo o que foi lançado. Toque numa venda para corrigir ou apagar.</p>
      </header>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/nova-venda" className="flex h-11 -skew-x-10 items-center justify-center rounded-sm bg-kerb-red font-semibold text-on-red">
          <span className="flex skew-x-10 items-center gap-1.5">
            <CirclePlus className="size-4" strokeWidth={2} aria-hidden />
            Nova venda
          </span>
        </Link>
        <Link href="/importar" className="chamfer-sm flex h-11 items-center justify-center gap-1.5 bg-surface-2 font-semibold">
          <Upload className="size-4" strokeWidth={2} aria-hidden />
          Importar
        </Link>
      </div>
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <History searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

async function History({ searchParams }: { searchParams: Promise<Params> }) {
  await requireManager();
  const params = await searchParams;
  const months = getMonths();
  const month = months.includes(one(params.mes)) ? one(params.mes) : getCurrentMonth();
  const sellers = getSellers();
  const sellerId = sellers.some((seller) => seller.id === one(params.vendedor)) ? one(params.vendedor) : "";
  const origin = one(params.origem) === "manual" || one(params.origem) === "planilha" ? one(params.origem) : "";
  const batch = one(params.lote);
  const query = one(params.busca).trim().toLowerCase();
  const closed = isGpClosed(month);

  const all = await loadSales(month);
  const nameOf = (id: string) => sellers.find((seller) => seller.id === id)?.name ?? "Vendedor desligado";
  const sales = all.filter(
    (sale) =>
      (!sellerId || sale.sellerId === sellerId) &&
      (!origin || sale.origin === origin) &&
      (!batch || sale.createdAt === batch) &&
      (!query || sale.model.toLowerCase().includes(query) || nameOf(sale.sellerId).toLowerCase().includes(query)),
  );
  const cars = sales.filter((sale) => sale.isCar).length;
  const accessories = sales.reduce((sum, sale) => sum + sale.accessories, 0);
  const batches = origin === "manual" ? [] : importBatches(all);

  const days = new Map<string, SaleRecord[]>();
  for (const sale of sales) days.set(sale.date, [...(days.get(sale.date) ?? []), sale]);
  const filtered = Boolean(sellerId || origin || batch || query);

  return (
    <>
      <SalesFilters
        months={[...months].reverse().map((value) => ({ value, label: gpName(value) }))}
        sellers={sellers.map(({ id, name }) => ({ id, name }))}
        values={{ mes: month, vendedor: sellerId, origem: origin, busca: one(params.busca), lote: batch }}
      />

      <section aria-label="Resumo" className="chamfer relative grid grid-cols-[auto_1fr_auto] gap-x-5 overflow-hidden bg-surface-1 p-4 pt-5">
        <span aria-hidden className="checker absolute inset-x-0 top-0 h-2" />
        {[
          { value: String(cars), label: cars === 1 ? "carro" : "carros" },
          { value: formatMoney(accessories), label: "em acessórios" },
          { value: String(sales.length), label: sales.length === 1 ? "lançamento" : "lançamentos" },
        ].map((item) => (
          <div key={item.label} className="flex min-w-0 flex-col">
            <span className="race truncate text-lg leading-tight tabular-nums">{item.value}</span>
            <span className="text-xs text-muted">{item.label}</span>
          </div>
        ))}
      </section>

      {closed && (
        <p className="chamfer-sm flex items-center gap-2 bg-surface-2 p-3 text-sm">
          <Lock className="size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
          O {gpName(month)} já foi encerrado: as vendas dele não mudam mais.
        </p>
      )}

      {batches.length > 0 && !batch && <ImportBatches month={month} batches={batches} locked={closed} />}
      {batch && (
        <p className="chamfer-sm flex items-center justify-between gap-2 bg-surface-2 p-3 text-sm">
          <span>Mostrando só uma importação.</span>
          <Link href={`/vendas?mes=${month}`} className="font-semibold underline underline-offset-4">
            Ver todas
          </Link>
        </p>
      )}

      {sales.length === 0 ? (
        <div className="chamfer flex flex-col gap-1 bg-surface-1 p-4">
          <p className="font-semibold">{filtered ? "Nenhuma venda com esses filtros." : `Nenhuma venda no ${gpName(month)}.`}</p>
          <p className="text-sm text-muted">{filtered ? "Troque ou limpe os filtros." : "As vendas lançadas aparecem aqui, da mais nova para a mais antiga."}</p>
        </div>
      ) : (
        [...days.entries()].map(([day, list]) => (
          <section key={day} aria-label={dayLabel(day)} className="flex flex-col gap-1.5">
            <h2 className="flex items-baseline justify-between px-1 text-sm">
              <span className="font-semibold">{dayLabel(day)}</span>
              <span className="text-muted tabular-nums">{pluralize(list.length, "lançamento", "lançamentos")}</span>
            </h2>
            <ul className="flex flex-col gap-1.5">
              {list.map((sale) => (
                <li key={sale.id}>
                  <SaleRow sale={sale} sellerName={nameOf(sale.sellerId)} locked={closed} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

function SaleRow({ sale, sellerName, locked }: { sale: SaleRecord; sellerName: string; locked: boolean }) {
  const title = sale.isCar ? sale.model || (sale.kind === "seminovo" ? "Seminovo" : "Carro") : "Acessório avulso";
  const tags = [
    sale.isCar && (sale.kind === "seminovo" ? "Seminovo" : "0km"),
    sale.accessories > 0 && `${formatMoney(sale.accessories)} acess.`,
    sale.isFinanced && "F&I",
    sale.tradeIn && "Troca",
  ].filter((tag): tag is string => Boolean(tag));
  const Origin = sale.origin === "planilha" ? FileSpreadsheet : PenLine;
  return (
    <Link href={`/vendas/${sale.id}`} className="chamfer-sm flex items-center gap-3 bg-surface-1 p-3">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate font-semibold">{sellerName}</span>
        </span>
        <span className="truncate text-sm">{title}</span>
        {tags.length > 0 && (
          <span className="flex flex-wrap gap-1 pt-0.5">
            {tags.map((tag) => (
              <span key={tag} className={`rounded-sm px-1.5 py-0.5 text-xs font-semibold ${tag === "F&I" ? "bg-gain/15 text-gain" : "bg-surface-2 text-muted"}`}>
                {tag}
              </span>
            ))}
          </span>
        )}
        <span className="flex items-center gap-1 pt-0.5 text-xs text-muted">
          <Origin className="size-3.5" strokeWidth={1.75} aria-hidden />
          {sale.origin === "planilha" ? "Planilha" : "Lançada à mão"} · {stamp(sale.createdAt)}
        </span>
      </span>
      {locked ? (
        <Lock className="size-4 shrink-0 text-muted" strokeWidth={1.75} aria-label="GP encerrado" />
      ) : (
        <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
      )}
    </Link>
  );
}
