import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { sellers } from "@/lib/data";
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
        <p className="text-sm text-muted">
          Lance a venda assim que ela fechar. No protótipo nada é salvo: a tela mostra o que a venda conta para o
          vendedor.
        </p>
      </header>
      <SaleForm sellers={sellers.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
