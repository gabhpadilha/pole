import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireManager } from "@/lib/current-seller";
import { getSellers, isDemoMode } from "@/lib/store";
import { ImportPanel } from "./_components/import-panel";

export const metadata = { title: "Importar vendas · Pole" };

export default function ImportPage() {
  return (
    <div className="flex flex-col gap-5 pt-2">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <Suspense fallback={<div className="chamfer h-64 animate-pulse bg-surface-1" />}>
        <Import />
      </Suspense>
    </div>
  );
}

async function Import() {
  await requireManager();
  return (
    <>
      <section className="flex flex-col gap-1 px-1">
        <p className="text-sm font-medium text-muted">Só para o gerente</p>
        <h1 className="race text-4xl leading-tight">Importar vendas</h1>
        <p className="text-base text-muted">Cada venda entra no GP do mês da data dela.</p>
      </section>
      <ImportPanel sellers={getSellers()} isDemo={isDemoMode()} />
    </>
  );
}
