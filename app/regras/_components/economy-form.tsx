"use client";

import { useState, useTransition } from "react";
import { saveEconomyRules } from "@/app/gestao/_actions/manager";
import {
  type EconomyRules,
  type GpPrize,
  type GpPrizes,
  GP_PRIZE_OPTIONS,
  MIN_CARS_MAX,
  PACK_NAMES,
  SALES_FICHAS_MAX,
  type SalesFichasRule,
  isValidEconomyRules,
  upperBandEnd,
} from "@/lib/economy";

const FICHAS_FIELDS: { key: keyof SalesFichasRule; label: string; hint: string }[] = [
  { key: "car", label: "Carro vendido", hint: "por carro" },
  { key: "withAccessory", label: "Com acessório", hint: "a mais por carro" },
  { key: "financed", label: "Financiado na loja (F&I)", hint: "a mais por carro" },
];

const BANDS: { key: Exclude<keyof GpPrizes, "minCars">; label: string }[] = [
  { key: "first", label: "1º lugar" },
  { key: "podium", label: "2º e 3º" },
  { key: "upper", label: "Do 4º até a metade" },
  { key: "lower", label: "Da metade para baixo" },
];

const prizeName = (prize: GpPrize) => (prize === "nenhum" ? "Nada" : `Pacote ${PACK_NAMES[prize]}`);

const inputClass = "h-11 w-20 rounded-sm border border-line bg-night px-3 text-base tabular-nums";

type Props = {
  initial: EconomyRules;
  base: EconomyRules;
  isCustom: boolean;
  /** Pilotos da loja, para o exemplo dos prêmios. */
  sellers: number;
};

/**
 * Fichas das vendas e prêmios do GP, nas mãos do gerente. As duas seções salvam a mesma
 * regra, que vale do GP atual em diante (GP que já terminou fica como estava).
 */
export function EconomyForm(props: Props) {
  // Recria o formulário quando a regra salva muda.
  return <Form key={JSON.stringify(props.initial)} {...props} />;
}

function Form({ initial, base, isCustom, sellers }: Props) {
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState(initial);
  const [message, setMessage] = useState<{ section: "fichas" | "prizes"; ok: boolean; text: string } | null>(null);
  const isValid = isValidEconomyRules(draft);
  const salesInvalid = FICHAS_FIELDS.some(({ key }) => !(draft.sales[key] >= 0 && draft.sales[key] <= SALES_FICHAS_MAX && Number.isInteger(draft.sales[key])));
  const full = draft.sales.car + draft.sales.withAccessory + draft.sales.financed;
  const half = upperBandEnd(sellers);
  const { prizes } = draft;

  function setSales(key: keyof SalesFichasRule, value: string) {
    setMessage(null);
    setDraft((current) => ({ ...current, sales: { ...current.sales, [key]: Number(value) } }));
  }

  function setPrizes(patch: Partial<GpPrizes>) {
    setMessage(null);
    setDraft((current) => ({ ...current, prizes: { ...current.prizes, ...patch } }));
  }

  function save(next: EconomyRules, section: "fichas" | "prizes") {
    startTransition(async () => {
      const result = await saveEconomyRules(next);
      setMessage(result.ok ? { section, ok: true, text: "Salvo. Vale do GP de agora em diante." } : { section, ok: false, text: result.message });
    });
  }

  function handleSubmit(section: "fichas" | "prizes") {
    return (event: React.FormEvent) => {
      event.preventDefault();
      if (isValid) save(draft, section);
    };
  }

  const feedback = (section: "fichas" | "prizes") =>
    message?.section === section && (
      <p role={message.ok ? "status" : "alert"} className={`text-sm font-semibold ${message.ok ? "text-gain" : "text-danger"}`}>
        {message.text}
      </p>
    );

  const submit = (label: string) => (
    <button
      type="submit"
      disabled={!isValid || isPending}
      className="h-11 w-full -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-40"
    >
      <span className="inline-block skew-x-10">{label}</span>
    </button>
  );

  return (
    <>
      <form noValidate onSubmit={handleSubmit("fichas")} className="chamfer flex flex-col gap-4 bg-surface-1 p-4" aria-labelledby="fichas-title">
        <div className="flex flex-col">
          <h2 id="fichas-title" className="race text-xl">
            Fichas das vendas
          </h2>
          <span className="text-sm text-muted">Quanto cada venda rende para o vendedor gastar no Box.</span>
        </div>
        <ul className="flex flex-col gap-2">
          {FICHAS_FIELDS.map(({ key, label, hint }) => (
            <li key={key}>
              <label className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 p-3">
                <span className="flex flex-col">
                  <span className="font-semibold">{label}</span>
                  <span className="text-sm text-muted">{hint}</span>
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={SALES_FICHAS_MAX}
                  value={Number.isFinite(draft.sales[key]) ? draft.sales[key] : ""}
                  onChange={(event) => setSales(key, event.target.value)}
                  className={inputClass}
                />
              </label>
            </li>
          ))}
        </ul>
        {salesInvalid ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            Cada valor vai de 0 a {SALES_FICHAS_MAX} fichas.
          </p>
        ) : (
          <p className="text-sm text-muted">
            Um carro com acessório e financiado na loja rende <b className="text-ink tabular-nums">{full} fichas</b>. Vale do GP de
            agora em diante; as vendas de GPs que já terminaram ficam como estavam.
          </p>
        )}
        {submit("Salvar fichas")}
        {feedback("fichas")}
      </form>

      <form noValidate onSubmit={handleSubmit("prizes")} className="chamfer flex flex-col gap-4 bg-surface-1 p-4" aria-labelledby="prizes-title">
        <div className="flex flex-col">
          <h2 id="prizes-title" className="race text-xl">
            Prêmios do GP
          </h2>
          <span className="text-sm text-muted">O pacote que cada posição ganha quando o GP é encerrado.</span>
        </div>
        <ul className="flex flex-col gap-2">
          {BANDS.map(({ key, label }) => (
            <li key={key}>
              <label className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 p-3">
                <span className="font-semibold">{label}</span>
                <select
                  value={prizes[key]}
                  onChange={(event) => setPrizes({ [key]: event.target.value as GpPrize })}
                  className="h-11 w-40 rounded-sm border border-line bg-night px-2 text-base"
                >
                  {GP_PRIZE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {prizeName(option)}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
          <li>
            <label className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 p-3">
              <span className="flex flex-col">
                <span className="font-semibold">Mínimo para ganhar</span>
                <span className="text-sm text-muted">carros vendidos no GP</span>
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={MIN_CARS_MAX}
                value={Number.isFinite(prizes.minCars) ? prizes.minCars : ""}
                onChange={(event) => setPrizes({ minCars: Number(event.target.value) })}
                className={inputClass}
              />
            </label>
          </li>
        </ul>
        {!(Number.isInteger(prizes.minCars) && prizes.minCars >= 0 && prizes.minCars <= MIN_CARS_MAX) ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            O mínimo vai de 0 a {MIN_CARS_MAX} carros.
          </p>
        ) : (
          sellers > 0 && (
            <p className="text-sm text-muted">
              Com {sellers} {sellers === 1 ? "piloto" : "pilotos"}: 1º {prizeName(prizes.first)}
              {sellers >= 2 && `, ${sellers >= 3 ? "2º e 3º" : "2º"} ${prizeName(prizes.podium)}`}
              {half > 4 ? `, 4º a ${half}º ${prizeName(prizes.upper)}` : half === 4 ? `, 4º ${prizeName(prizes.upper)}` : ""}
              {sellers > Math.max(3, half) &&
                `, ${Math.max(4, half + 1)}º${sellers > Math.max(4, half + 1) ? ` a ${sellers}º` : ""} ${prizeName(prizes.lower)}`}
              . Se o pacote só tiver carro repetido, o piloto recebe metade do preço em fichas.
            </p>
          )
        )}
        {submit("Salvar prêmios")}
        {feedback("prizes")}
        {isCustom && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setDraft(base);
              save(base, "prizes");
            }}
            className="h-11 text-sm font-semibold text-muted underline underline-offset-4"
          >
            Voltar às fichas e prêmios padrão
          </button>
        )}
      </form>
    </>
  );
}
