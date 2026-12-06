import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CURRENT_MONTH } from "@/lib/data";
import { gpName } from "@/lib/format";
import { ImportPanel } from "./_components/import-panel";

export default function ImportPage() {
  const gpLabel = gpName(CURRENT_MONTH);

  return (
    <div className="flex flex-col gap-5 pt-2">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <section className="flex flex-col gap-1 px-1">
        <p className="text-sm font-medium text-muted">Só para o gerente</p>
        <h1 className="race text-4xl leading-tight">Importar vendas</h1>
        <p className="text-base text-muted">As vendas entram no {gpLabel}.</p>
      </section>
      <ImportPanel gpLabel={gpLabel} />
    </div>
  );
}
