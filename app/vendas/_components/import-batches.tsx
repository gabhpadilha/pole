"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";
import { deleteImport } from "@/app/gestao/_actions/manager";
import { formatMoney, pluralize } from "@/lib/format";
import { stamp } from "./when";

type Batch = { createdAt: string; rows: number; cars: number; accessories: number };

/** As planilhas importadas no mês: ver só as linhas de uma, ou desfazer a importação inteira (planilha repetida). */
export function ImportBatches({ month, batches, locked }: { month: string; batches: Batch[]; locked: boolean }) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function remove(createdAt: string) {
    startTransition(async () => {
      const result = await deleteImport(createdAt);
      setConfirming(null);
      setMessage(result.ok ? `Importação desfeita: ${pluralize(result.count ?? 0, "linha saiu", "linhas saíram")}.` : result.message);
    });
  }

  return (
    <section aria-labelledby="imports-title" className="chamfer flex flex-col gap-2 bg-surface-1 p-4">
      <h2 id="imports-title" className="flex items-center gap-2 font-semibold">
        <FileSpreadsheet className="size-4 text-muted" strokeWidth={1.75} aria-hidden />
        Planilhas importadas
      </h2>
      {message && (
        <p role="status" className="text-sm font-semibold">
          {message}
        </p>
      )}
      <ul className="flex flex-col">
        {batches.map((batch) => (
          <li key={batch.createdAt} className="flex flex-col gap-2 border-t border-line py-2.5 first:border-t-0">
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">Importada em {stamp(batch.createdAt)}</span>
                <span className="text-xs text-muted tabular-nums">
                  {pluralize(batch.cars, "carro", "carros")} · {formatMoney(batch.accessories)} em acessórios · {pluralize(batch.rows, "linha", "linhas")}
                </span>
              </span>
              <Link
                href={`/vendas?mes=${month}&lote=${encodeURIComponent(batch.createdAt)}`}
                className="flex h-11 shrink-0 items-center px-2 text-sm font-semibold underline underline-offset-4"
              >
                Ver
              </Link>
            </div>
            {!locked &&
              (confirming === batch.createdAt ? (
                <div className="flex flex-col gap-2 rounded-sm bg-surface-2 p-3">
                  <p className="text-sm">
                    Desfazer esta importação? As {pluralize(batch.rows, "linha", "linhas")} saem da corrida. Use quando a mesma planilha entrou duas
                    vezes.
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setConfirming(null)} className="chamfer-sm h-11 flex-1 bg-surface-1 text-sm font-semibold">
                      Manter
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => remove(batch.createdAt)}
                      className="chamfer-sm h-11 flex-1 bg-danger text-sm font-semibold text-on-bright disabled:opacity-60"
                    >
                      {isPending ? "Desfazendo…" : "Desfazer"}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(batch.createdAt)}
                  className="h-11 w-fit text-sm font-semibold text-danger"
                >
                  Desfazer importação
                </button>
              ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
