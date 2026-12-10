"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

type Props = {
  months: { value: string; label: string }[];
  sellers: { id: string; name: string }[];
  values: { mes: string; vendedor: string; origem: string; busca: string; lote: string };
};

const INPUT = "h-11 w-full rounded-sm border border-line bg-surface-2 px-3 text-base";

/** Filtros do histórico: mudam o endereço (dá para voltar e compartilhar o link). */
export function SalesFilters({ months, sellers, values }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(values.busca);

  function go(changes: Partial<Props["values"]>) {
    const next = { ...values, busca: search, ...changes };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const hasFilters = Boolean(values.vendedor || values.origem || values.busca || values.lote);

  return (
    <section aria-label="Filtros" className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
          GP
          <select value={values.mes} onChange={(event) => go({ mes: event.target.value, lote: "" })} className={`${INPUT} text-ink`}>
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
          Vendedor
          <select value={values.vendedor} onChange={(event) => go({ vendedor: event.target.value })} className={`${INPUT} text-ink`}>
            <option value="">Todos</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div role="group" aria-label="Origem" className="flex gap-0.5 rounded-full bg-surface-1 p-1">
        {[
          { value: "", text: "Todas" },
          { value: "manual", text: "À mão" },
          { value: "planilha", text: "Planilha" },
        ].map((option) => (
          <button
            key={option.text}
            type="button"
            aria-pressed={values.origem === option.value}
            onClick={() => go({ origem: option.value, lote: "" })}
            className={`h-11 flex-1 rounded-full text-sm font-semibold ${values.origem === option.value ? "bg-surface-2 text-ink" : "text-muted"}`}
          >
            {option.text}
          </button>
        ))}
      </div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          go({});
        }}
        className="flex gap-2"
      >
        <label className="relative flex-1">
          <span className="sr-only">Buscar carro ou vendedor</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onBlur={() => search !== values.busca && go({})}
            placeholder="Buscar carro ou vendedor"
            className={`${INPUT} pl-9`}
          />
        </label>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              go({ vendedor: "", origem: "", busca: "", lote: "" });
            }}
            className="chamfer-sm flex h-11 items-center gap-1 bg-surface-2 px-3 text-sm font-semibold"
          >
            <X className="size-4" strokeWidth={2} aria-hidden />
            Limpar
          </button>
        )}
      </form>
    </section>
  );
}
