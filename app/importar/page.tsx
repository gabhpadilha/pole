import { CURRENT_MONTH } from "@/lib/data";
import { gpName } from "@/lib/format";
import { ImportPanel } from "./_components/import-panel";

export default function ImportPage() {
  const gpLabel = gpName(CURRENT_MONTH);

  return (
    <div className="flex flex-col gap-5 pt-2">
      <section className="flex flex-col gap-1 px-1">
        <p className="text-sm font-medium text-muted">Só para o gestor</p>
        <h1 className="race text-4xl leading-tight">Importar vendas</h1>
        <p className="text-base text-muted">As vendas entram no {gpLabel}.</p>
      </section>
      <ImportPanel gpLabel={gpLabel} />
    </div>
  );
}
