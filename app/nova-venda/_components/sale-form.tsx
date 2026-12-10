"use client";

import { type ReactNode, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Trash2 } from "lucide-react";
import { formatMoney, gpName } from "@/lib/format";
import { addSale, deleteSale, updateSale } from "@/app/gestao/_actions/manager";

type SellerOption = { id: string; name: string };

/** Carro parado no estoque há mais que isso conta como encalhado (o gerente ajusta nas regras, no app de verdade). */
const STALE_DAYS = 90;

/** O mês anterior a "AAAA-MM". */
function previousMonth(month: string): string {
  const [year, number] = month.split("-").map(Number);
  return number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, "0")}`;
}

/** Em qual GP a venda entra, ou por que não entra. O mês que passou aceita venda até o gerente encerrar o GP. */
function gpForDate(date: string, today: string, isLastClosed: boolean): { gp?: string; error?: string } {
  if (!date) return {};
  if (date > today) return { error: "A data não pode ser depois de hoje." };
  const month = date.slice(0, 7);
  if (month === today.slice(0, 7)) return { gp: gpName(month) };
  if (month === previousMonth(today.slice(0, 7)) && !isLastClosed) return { gp: `${gpName(month)}, que o gerente ainda não encerrou` };
  return { error: `O ${gpName(month)} já foi encerrado: venda com essa data não entra mais.` };
}

/** A venda que está sendo corrigida (tela Vendas → tocar numa venda). */
export type EditingSale = {
  id: string;
  isCar: boolean;
  origin: "manual" | "planilha";
  sellerId: string;
  date: string;
  model: string;
  kind: "0km" | "seminovo";
  stockSince: string;
  accessories: number;
  isFinanced: boolean;
  financeReturn: number;
  tradeIn: { model: string; appraisal: number; paid: number } | null;
};

function draftOf(sale: EditingSale): Draft {
  return {
    sellerId: sale.sellerId,
    date: sale.date,
    model: sale.model,
    kind: sale.kind,
    stockSince: sale.stockSince,
    accessories: sale.accessories ? String(sale.accessories) : "",
    isFinanced: sale.isFinanced,
    financeReturn: sale.financeReturn ? String(sale.financeReturn) : "",
    hasTradeIn: sale.tradeIn !== null,
    tradeModel: sale.tradeIn?.model ?? "",
    appraisal: sale.tradeIn?.appraisal ? String(sale.tradeIn.appraisal) : "",
    paid: sale.tradeIn?.paid ? String(sale.tradeIn.paid) : "",
  };
}

type Draft = {
  sellerId: string;
  date: string;
  model: string;
  kind: "0km" | "seminovo";
  stockSince: string;
  accessories: string;
  isFinanced: boolean;
  financeReturn: string;
  hasTradeIn: boolean;
  tradeModel: string;
  appraisal: string;
  paid: string;
};

const EMPTY: Draft = {
  sellerId: "",
  date: "",
  model: "",
  kind: "0km",
  stockSince: "",
  accessories: "",
  isFinanced: false,
  financeReturn: "",
  hasTradeIn: false,
  tradeModel: "",
  appraisal: "",
  paid: "",
};

function daysBetween(from: string, to: string) {
  const start = Date.parse(from);
  const end = Date.parse(to);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

/** Nota da troca (proposta): pagou a avaliação = 70; 10% abaixo = 100; 20% acima = 0. */
function tradeScore(appraisal: number, paid: number) {
  if (!(appraisal > 0) || !(paid > 0)) return null;
  const diff = (paid - appraisal) / appraisal;
  if (diff <= -0.1) return 100;
  if (diff <= 0) return Math.round(70 + (-diff / 0.1) * 30);
  if (diff >= 0.2) return 0;
  return Math.round(70 - (diff / 0.2) * 70);
}

const INPUT = "h-11 w-full rounded-sm border border-line bg-surface-2 px-3 text-base";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {label}
        {children}
      </label>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex gap-0.5 rounded-full bg-night p-1">
        {[
          { key: true, text: "Sim" },
          { key: false, text: "Não" },
        ].map((option) => (
          <button
            key={option.text}
            type="button"
            aria-pressed={value === option.key}
            onClick={() => onChange(option.key)}
            className={`h-11 min-w-16 rounded-full px-3 text-sm font-semibold ${
              value === option.key ? "bg-kerb-red text-on-red" : "text-muted"
            }`}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Formulário da venda, em 4 blocos: quem e o quê, estoque, acessórios e F&I, troca. Com `editing`, corrige uma venda
 * já lançada (e pode apagá-la); acessório avulso da planilha mostra só vendedor, data e valor.
 */
export function SaleForm({
  sellers,
  today,
  isLastClosed,
  isDemo,
  editing,
  backHref = "/vendas",
}: {
  sellers: SellerOption[];
  today: string;
  isLastClosed: boolean;
  isDemo: boolean;
  editing?: EditingSale;
  backHref?: string;
}) {
  const router = useRouter();
  const isCar = editing ? editing.isCar : true;
  const [draft, setDraft] = useState<Draft>(editing ? draftOf(editing) : { ...EMPTY, date: today });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [saveError, setSaveError] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [hasTriedSend, setHasTriedSend] = useState(false);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setIsSent(false);
    setDraft((current) => ({ ...current, [key]: value }));
  }

  const days = draft.stockSince ? daysBetween(draft.stockSince, draft.date) : null;
  const isStale = days !== null && days > STALE_DAYS;
  const accessories = Number(draft.accessories) || 0;
  const score = draft.hasTradeIn ? tradeScore(Number(draft.appraisal), Number(draft.paid)) : null;
  const seller = sellers.find((item) => item.id === draft.sellerId);
  const dateCheck = gpForDate(draft.date, today, isLastClosed);

  const missing = [
    !draft.sellerId && "o vendedor",
    isCar && !editing && !draft.model.trim() && "o carro",
    !draft.date && "a data",
    dateCheck.error && "uma data de GP aberto",
    isCar && draft.hasTradeIn && score === null && "a avaliação e o valor pago da troca",
  ].filter((item): item is string => Boolean(item));

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setHasTriedSend(true);
    if (missing.length > 0) return;
    if (isDemo) {
      setIsSent(true);
      return;
    }
    startTransition(async () => {
      const input = {
        sellerId: draft.sellerId,
        date: draft.date,
        model: draft.model.trim(),
        kind: draft.kind,
        stockSince: draft.stockSince,
        accessories,
        isFinanced: draft.isFinanced,
        financeReturn: Number(draft.financeReturn) || 0,
        tradeIn: draft.hasTradeIn
          ? { model: draft.tradeModel.trim(), appraisal: Number(draft.appraisal), paid: Number(draft.paid) }
          : null,
      };
      const result = editing ? await updateSale(editing.id, { ...input, isCar }) : await addSale(input);
      if (!result.ok) {
        setSaveError(result.message);
        return;
      }
      setSaveError("");
      setIsSent(true);
    });
  }

  function handleDelete() {
    if (!editing) return;
    if (isDemo) {
      setSaveError("No modo demonstração nada é apagado.");
      setConfirmDelete(false);
      return;
    }
    startTransition(async () => {
      const result = await deleteSale(editing.id);
      if (!result.ok) {
        setSaveError(result.message);
        setConfirmDelete(false);
        return;
      }
      router.push(backHref);
    });
  }

  const summary = [
    { label: "Carro vendido", value: `+1 ${draft.kind === "0km" ? "0km" : "seminovo"}` },
    { label: "Acessórios", value: accessories ? `+${formatMoney(accessories)}` : "nenhum" },
    { label: "F&I", value: draft.isFinanced ? `financiado${Number(draft.financeReturn) ? `, retorno de ${formatMoney(Number(draft.financeReturn))}` : ""}` : "não financiado" },
    { label: "Estoque", value: days === null ? "sem a data de entrada" : `${days} dias${isStale ? ": encalhado vendido!" : ""}` },
    { label: "Troca", value: !draft.hasTradeIn ? "sem troca" : score === null ? "–" : `nota ${score}` },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <fieldset className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
        <legend className="race float-left mb-1 text-lg uppercase">A venda</legend>
        <Field label="Vendedor">
          <select value={draft.sellerId} onChange={(event) => set("sellerId", event.target.value)} className={INPUT}>
            <option value="">Escolha</option>
            {sellers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Data da venda">
            <input type="date" value={draft.date} onChange={(event) => set("date", event.target.value)} className={INPUT} />
          </Field>
          {isCar && <Field label="Tipo">
            <select
              value={draft.kind}
              onChange={(event) => set("kind", event.target.value === "seminovo" ? "seminovo" : "0km")}
              className={INPUT}
            >
              <option value="0km">0km</option>
              <option value="seminovo">Seminovo</option>
            </select>
          </Field>}
        </div>
        {dateCheck.error ? (
          <p className="-mt-1 text-sm font-semibold text-danger">{dateCheck.error}</p>
        ) : (
          dateCheck.gp && <p className="-mt-1 text-sm text-muted">Entra no {dateCheck.gp}.</p>
        )}
        {isCar ? (
          <Field label="Carro" hint="Modelo e versão, como no estoque.">
            <input
              value={draft.model}
              onChange={(event) => set("model", event.target.value)}
              placeholder="Ex.: HB20 Comfort 1.0"
              className={INPUT}
            />
          </Field>
        ) : (
          <p className="text-sm text-muted">Acessório avulso, lançado pela planilha.</p>
        )}
      </fieldset>

      {isCar && <fieldset className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
        <legend className="race float-left mb-1 text-lg uppercase">Estoque</legend>
        <Field label="Entrou no estoque em" hint={`Mais de ${STALE_DAYS} dias parado conta como carro encalhado.`}>
          <input
            type="date"
            value={draft.stockSince}
            onChange={(event) => set("stockSince", event.target.value)}
            className={INPUT}
          />
        </Field>
        {days !== null && (
          <p className={`text-sm font-semibold ${isStale ? "text-gold" : "text-muted"}`}>
            {days} dias em estoque{isStale ? ": carro encalhado." : "."}
          </p>
        )}
      </fieldset>}

      <fieldset className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
        <legend className="race float-left mb-1 text-lg uppercase">{isCar ? "Acessórios e F&I" : "Acessórios"}</legend>
        <Field label="Acessórios vendidos (R$)">
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={draft.accessories}
            onChange={(event) => set("accessories", event.target.value)}
            placeholder="0"
            className={`${INPUT} tabular-nums`}
          />
        </Field>
        {isCar && <Toggle label="Financiado pela loja (F&I)?" value={draft.isFinanced} onChange={(value) => set("isFinanced", value)} />}
        {isCar && draft.isFinanced && (
          <Field label="Retorno do banco (R$)" hint="Se ainda não sabe, deixe em branco e complete depois.">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={draft.financeReturn}
              onChange={(event) => set("financeReturn", event.target.value)}
              className={`${INPUT} tabular-nums`}
            />
          </Field>
        )}
      </fieldset>

      {isCar && <fieldset className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
        <legend className="race float-left mb-1 text-lg uppercase">Troca</legend>
        <Toggle label="Entrou usado na troca?" value={draft.hasTradeIn} onChange={(value) => set("hasTradeIn", value)} />
        {draft.hasTradeIn && (
          <>
            <Field label="Usado">
              <input
                value={draft.tradeModel}
                onChange={(event) => set("tradeModel", event.target.value)}
                placeholder="Ex.: Celta 2012"
                className={INPUT}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Avaliação do gerente (R$)">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={draft.appraisal}
                  onChange={(event) => set("appraisal", event.target.value)}
                  className={`${INPUT} tabular-nums`}
                />
              </Field>
              <Field label="Valor pago (R$)">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={draft.paid}
                  onChange={(event) => set("paid", event.target.value)}
                  className={`${INPUT} tabular-nums`}
                />
              </Field>
            </div>
            {score !== null && (
              <p className="text-sm text-muted">
                Nota da troca: <b className="race text-base text-ink not-italic">{score}</b>. Pagar a avaliação vale 70;
                10% abaixo vale 100; 20% acima vale 0.
              </p>
            )}
          </>
        )}
      </fieldset>}

      {hasTriedSend && missing.length > 0 && (
        <p role="alert" className="text-sm font-semibold text-danger">
          Falta preencher {missing.join(", ")}.
        </p>
      )}
      {saveError && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {saveError}
        </p>
      )}

      {isSent && seller && editing ? (
        <section aria-live="polite" className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-5 text-gain" strokeWidth={1.5} aria-hidden />
            {isDemo ? "Demonstração: a correção não foi salva." : "Venda corrigida."}
          </p>
          <Link href={backHref} className="flex h-11 items-center justify-center text-sm font-semibold underline underline-offset-4">
            Voltar às vendas
          </Link>
        </section>
      ) : isSent && seller ? (
        <section aria-live="polite" className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-5 text-gain" strokeWidth={1.5} aria-hidden />
            Venda lançada: {draft.model} para {seller.name}
          </p>
          <dl className="flex flex-col gap-1.5 text-sm">
            {summary.map((item) => (
              <div key={item.label} className="flex justify-between gap-3 border-b border-line pb-1.5">
                <dt className="text-muted">{item.label}</dt>
                <dd className="text-right font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
          {isDemo && <p className="text-xs text-muted">Demonstração: a venda não foi salva.</p>}
          <button
            type="button"
            onClick={() => {
              setDraft({ ...EMPTY, date: draft.date });
              setIsSent(false);
              setHasTriedSend(false);
            }}
            className="h-11 text-sm font-semibold underline underline-offset-4"
          >
            Lançar outra venda
          </button>
          <Link href="/vendas" className="flex h-11 items-center justify-center text-sm text-muted underline-offset-4 hover:underline">
            Ver todas as vendas
          </Link>
        </section>
      ) : (
        <div className="sticky bottom-20 bg-night/90 py-2 backdrop-blur">
          <button
            type="submit"
            disabled={isPending}
            className="h-11 w-full -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-60"
          >
            <span className="inline-block skew-x-10">
              {editing ? (isPending ? "Salvando…" : "Salvar correção") : isPending ? "Lançando…" : "Lançar venda"}
            </span>
          </button>
        </div>
      )}

      {editing && (
        <section className="chamfer flex flex-col gap-2 bg-surface-1 p-4">
          {confirmDelete ? (
            <>
              <p className="font-semibold">Apagar esta venda?</p>
              <p className="text-sm text-muted">Ela sai da corrida e da nota do vendedor. Não tem volta.</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmDelete(false)} className="chamfer-sm h-11 flex-1 bg-surface-2 font-semibold">
                  Não apagar
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleDelete}
                  className="chamfer-sm h-11 flex-1 bg-danger font-semibold text-on-bright disabled:opacity-60"
                >
                  {isPending ? "Apagando…" : "Apagar venda"}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-11 items-center justify-center gap-2 text-sm font-semibold text-danger"
            >
              <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
              Apagar esta venda
            </button>
          )}
        </section>
      )}
    </form>
  );
}
