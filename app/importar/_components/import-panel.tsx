"use client";

import { useRef, useState, useTransition } from "react";
import { CircleAlert, FileSpreadsheet, Flag } from "lucide-react";
import { type ImportSummary, parseSalesCsv } from "@/lib/csv";
import { formatMoney, pluralize } from "@/lib/format";
import type { Seller } from "@/lib/types";
import { importSales } from "@/app/gestao/_actions/manager";

type Status = "idle" | "preview" | "done";

type ImportPanelProps = { sellers: Seller[]; isDemo: boolean };

export function ImportPanel({ sellers, isDemo }: ImportPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [savedCount, setSavedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState("");
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [error, setError] = useState("");

  function showPreview(text: string, name: string) {
    const parsed = parseSalesCsv(text, sellers);
    if (parsed.sales.length === 0) {
      setError("A planilha está vazia. Confira se exportou as vendas do mês.");
      return;
    }
    setError("");
    setFileName(name);
    setSummary(parsed);
    setStatus("preview");
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    showPreview(await file.text(), file.name);
    event.target.value = "";
  }

  async function handleExample() {
    try {
      const response = await fetch("/exemplo-vendas.csv");
      showPreview(await response.text(), "exemplo-vendas.csv");
    } catch (err) {
      console.error(err);
      setError("Não foi possível abrir a planilha de exemplo. Confira a conexão.");
    }
  }

  function handleReset() {
    setStatus("idle");
    setError("");
    setSummary(null);
    setFileName("");
  }

  const validCount = summary ? summary.sales.length - summary.problems.length : 0;

  function handleConfirm() {
    if (!summary) return;
    const rows = summary.sales.flatMap((sale) =>
      sale.seller && sale.kind ? [{ sellerId: sale.seller.id, date: sale.date, kind: sale.kind, value: sale.value }] : [],
    );
    if (isDemo) {
      setSavedCount(rows.length);
      setStatus("done");
      return;
    }
    startTransition(async () => {
      const result = await importSales(rows);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError("");
      setSavedCount(result.count ?? rows.length);
      setStatus("done");
    });
  }

  if (status === "done" && summary) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-lg bg-surface-1 p-4 shadow-panel">
        <Flag className="size-6 text-gain" strokeWidth={1.5} aria-hidden />
        <h2 className="race text-xl">Vendas lançadas</h2>
        <p className="text-base">
          {pluralize(savedCount, "venda entrou", "vendas entraram")} no GP. Os carros
          já andaram no circuito.
        </p>
        {isDemo && <p className="text-sm text-muted">Demonstração: nada foi salvo de verdade.</p>}
        <button
          type="button"
          onClick={handleReset}
          className="h-11 -skew-x-10 rounded-sm border border-line px-5 text-base font-semibold"
        >
          <span className="inline-block skew-x-10">Importar outra planilha</span>
        </button>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3 rounded-lg border border-dashed border-line p-5 text-center">
        <FileSpreadsheet className="mx-auto size-8 text-muted" strokeWidth={1.5} aria-hidden />
        <p className="text-base">
          Exporte as vendas do mês no sistema da loja e envie o arquivo CSV aqui.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="sr-only"
          aria-label="Escolher planilha"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-11 -skew-x-10 rounded-sm bg-kerb-red text-base font-semibold text-on-red"
        >
          <span className="inline-block skew-x-10">Escolher planilha</span>
        </button>
        {isDemo && (
          <button
            type="button"
            onClick={handleExample}
            className="h-11 text-sm font-medium text-muted underline underline-offset-4"
          >
            Testar com a planilha de exemplo
          </button>
        )}
        {error && status === "idle" && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </section>

      {status === "preview" && summary && (
        <section className="flex flex-col gap-4" aria-live="polite">
          <div>
            <h2 className="race text-xl">Confira antes de lançar</h2>
            <p className="text-sm text-muted">
              {fileName} · {pluralize(summary.sales.length, "linha", "linhas")}
            </p>
          </div>

          <ul className="border-y border-line">
            {summary.bySeller.map(({ seller, cars, accessories }) => (
              <li
                key={seller.id}
                className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-b-0"
              >
                <span
                  className="race bg-ink text-on-bright flex h-7 w-9 shrink-0 items-center justify-center rounded-full text-sm leading-none"
                >
                  {seller.raceNumber}
                </span>
                <span className="min-w-0 flex-1 truncate text-base font-semibold">{seller.name}</span>
                <span className="text-right text-sm tabular-nums">
                  {cars > 0 && <span className="block">+{pluralize(cars, "carro", "carros")}</span>}
                  {accessories > 0 && (
                    <span className="block text-muted">+{formatMoney(accessories)} em acessórios</span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          {summary.problems.length > 0 && (
            <div className="flex flex-col gap-2 rounded-lg bg-surface-1 p-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-danger">
                <CircleAlert className="size-4" strokeWidth={1.5} aria-hidden />
                {pluralize(summary.problems.length, "linha ficou", "linhas ficaram")} de fora
              </p>
              <ul className="flex flex-col gap-1 text-sm">
                {summary.problems.map((sale) => (
                  <li key={sale.line}>
                    Linha {sale.line}:{" "}
                    {!sale.seller
                      ? `"${sale.sellerName}" não está na equipe. Cadastre o vendedor ou corrija o nome na planilha.`
                      : "tipo de venda não reconhecido. Use Veículo ou Acessório."}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="h-11 -skew-x-10 rounded-sm border border-line text-base font-semibold"
            >
              <span className="inline-block skew-x-10">Cancelar</span>
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={validCount === 0 || isPending}
              className="h-11 -skew-x-10 rounded-sm bg-kerb-red text-base font-semibold text-on-red disabled:opacity-50"
            >
              <span className="inline-block skew-x-10">
                Lançar {pluralize(validCount, "venda", "vendas")}
              </span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
