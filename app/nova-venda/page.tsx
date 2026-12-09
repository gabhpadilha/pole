import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireManager } from "@/lib/current-seller";
import { getCurrentMonth, getSellers, getToday, isDemoMode, isGpClosed } from "@/lib/store";
import { isoDay } from "@/lib/format";
import { SaleForm } from "./_components/sale-form";

export const metadata = { title: "Nova venda · Pole" };

/** O gerente lança cada venda à mão: entra o que a planilha do sistema não traz (estoque, troca, F&I). */
export default function NewSalePage() {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/gestao" className="-mb-2 -ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Nova venda</h1>
        <p className="text-sm text-muted">Lance a venda assim que ela fechar. O carro do vendedor anda na hora.</p>
      </header>
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  await requireManager();
  const today = isoDay(getToday());
  const [year, month] = today.slice(0, 7).split("-").map(Number);
  const lastMonth = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
  return (
    <SaleForm
      key={getCurrentMonth()}
      sellers={getSellers().map(({ id, name }) => ({ id, name }))}
      today={today}
      isLastClosed={isGpClosed(lastMonth)}
      isDemo={isDemoMode()}
    />
  );
}
