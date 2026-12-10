import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";
import { requireManager } from "@/lib/current-seller";
import { formatMoney, gpName, isoDay } from "@/lib/format";
import { loadSale } from "@/lib/sales";
import { getSellers, getToday, isDemoMode, isGpClosed } from "@/lib/store";
import { SaleForm } from "@/app/nova-venda/_components/sale-form";
import { dayLabel, stamp } from "../_components/when";

export const metadata = { title: "Corrigir venda · Pole" };

/** Uma venda do histórico: corrigir ou apagar (só com o GP dela aberto). */
export default function SalePage({ params }: PageProps<"/vendas/[id]">) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <Sale params={params} />
      </Suspense>
    </div>
  );
}

async function Sale({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;
  const sale = await loadSale(id);
  if (!sale) notFound();
  const month = sale.date.slice(0, 7);
  const back = `/vendas?mes=${month}`;
  const sellers = getSellers();
  const seller = sellers.find((item) => item.id === sale.sellerId);
  const today = isoDay(getToday());
  const [year, number] = today.slice(0, 7).split("-").map(Number);
  const lastMonth = number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, "0")}`;

  return (
    <>
      <Link href={back} className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar às vendas
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Corrigir venda</h1>
        <p className="text-sm text-muted">
          {sale.origin === "planilha" ? "Veio da planilha" : "Lançada à mão"} em {stamp(sale.createdAt)} · {gpName(month)}
        </p>
      </header>
      {isGpClosed(month) ? (
        <section className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="size-4 text-muted" strokeWidth={1.75} aria-hidden />O {gpName(month)} já foi encerrado
          </p>
          <p className="text-sm text-muted">Venda de GP encerrado não muda mais: o pódio e os prêmios já foram entregues.</p>
          <dl className="flex flex-col gap-1.5 text-sm">
            {[
              ["Vendedor", seller?.name ?? "Vendedor desligado"],
              ["Data", dayLabel(sale.date)],
              ["Carro", sale.isCar ? sale.model || "Sem modelo" : "Acessório avulso"],
              ["Acessórios", formatMoney(sale.accessories)],
              ["F&I", sale.isFinanced ? "Financiado pela loja" : "Não"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-line pb-1.5">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : (
        <SaleForm
          key={sale.id}
          sellers={sellers.map(({ id: sellerId, name }) => ({ id: sellerId, name }))}
          today={today}
          isLastClosed={isGpClosed(lastMonth)}
          isDemo={isDemoMode()}
          editing={sale}
          backHref={back}
        />
      )}
    </>
  );
}
