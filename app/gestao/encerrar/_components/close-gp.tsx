"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, Flag, X } from "lucide-react";
import { MiniCard } from "@/components/mini-card";
import { closeGp } from "@/app/gestao/_actions/manager";
import type { Seller } from "@/lib/types";
import { formatScore, gpName, monthName, pluralize } from "@/lib/format";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";

type PodiumRow = {
  position: number;
  seller: Seller;
  score: number;
  numbers: SellerNumbers;
};

type CloseGpProps = {
  /** O GP que terminou e espera o gerente encerrar. */
  month: string;
  /** O GP que já está correndo. */
  nextMonth: string;
  /** O gerente já encerrou (o banco guarda). */
  isClosed: boolean;
  carsSold: number;
  /** A classificação inteira do GP, do P1 ao último. */
  ranking: PodiumRow[];
  defaults: ScoreSettings;
};

/** Revelação do P3 ao P1, um toque por vez: o gerente pode mostrar na reunião. */
const STEPS = ["P3", "P2", "o vencedor"] as const;
/** Depois do vencedor, um toque mostra o resto da classificação. */
const FULL_STEP = STEPS.length;

export function CloseGp({
  month,
  nextMonth,
  isClosed,
  carsSold,
  ranking,
  defaults,
}: CloseGpProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const confirmRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const gp = gpName(month);
  const monthLower = monthName(month).toLowerCase();

  function handleClose() {
    startTransition(async () => {
      const result = await closeGp(month, ranking.slice(0, 3).map((row) => row.seller.id));
      confirmRef.current?.close();
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError("");
      setStep(0);
    });
  }

  return (
    <>
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted">Só para o gerente</p>
        <h1 className="race text-3xl leading-tight">Encerrar o GP</h1>
      </header>

      <section className="chamfer relative flex flex-col gap-3 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="race text-2xl leading-tight">{gp}</h2>
          <span
            className={`text-sm font-semibold ${isClosed ? "text-gain" : "text-gold"}`}
          >
            {isClosed ? "Encerrado" : "Esperando você"}
          </span>
        </div>
        {isClosed ? (
          <p className="flex items-start gap-2 text-sm">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-gain"
              strokeWidth={1.5}
              aria-hidden
            />
            Pódio revelado. Vendas com data de {monthLower} não entram mais.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5 text-sm">
            <li>
              {pluralize(carsSold, "carro lançado", "carros lançados")} em{" "}
              {monthLower}.
            </li>
            <li className="text-muted">
              Faltou alguma venda? Lance em Nova venda com a data de{" "}
              {monthLower}: ela ainda entra neste GP.
            </li>
            <li className="text-muted">
              Ao encerrar, o pódio sai para a equipe e as vendas de {monthLower}{" "}
              fecham.
            </li>
          </ul>
        )}
        {isClosed ? (
          <button
            type="button"
            onClick={() => setStep(0)}
            className="chamfer-sm h-12 bg-surface-2 font-semibold"
          >
            Ver a revelação de novo
          </button>
        ) : (
          <button
            type="button"
            onClick={() => confirmRef.current?.showModal()}
            className="chamfer-sm flex h-12 items-center justify-center gap-2 bg-kerb-red font-semibold text-on-red"
          >
            <Flag className="size-5" strokeWidth={1.5} aria-hidden />
            Encerrar o {gp}
          </button>
        )}
      </section>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      <p className="text-sm text-muted">
        O {gpName(nextMonth)} já está correndo: começou sozinho no dia 1º e
        termina no último dia do mês.
      </p>

      <dialog
        ref={confirmRef}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(94vw,24rem)] bg-transparent p-0 text-ink backdrop:bg-night/80 backdrop:backdrop-blur-sm"
      >
        <div className="chamfer flex flex-col gap-3 bg-surface-1 p-5">
          <h2 id="confirm-title" className="race text-2xl leading-tight">
            Encerrar o {gp}?
          </h2>
          <p className="text-sm text-muted">
            Depois disso, nenhuma venda com data de {monthLower} entra mais, e o
            pódio aparece para todo mundo.
          </p>
          <button
            type="button"
            disabled={isPending}
            onClick={handleClose}
            className="chamfer-sm h-12 bg-kerb-red font-semibold text-on-red disabled:opacity-60"
          >
            Encerrar e revelar o pódio
          </button>
          <button
            type="button"
            onClick={() => confirmRef.current?.close()}
            className="h-11 text-sm font-semibold text-muted"
          >
            Ainda não
          </button>
        </div>
      </dialog>

      {step !== null && (
        <Reveal
          gp={gp}
          ranking={ranking}
          defaults={defaults}
          step={step}
          onNext={() => setStep(step + 1)}
          onClose={() => setStep(null)}
        />
      )}
    </>
  );
}

type RevealProps = {
  gp: string;
  ranking: PodiumRow[];
  defaults: ScoreSettings;
  step: number;
  onNext: () => void;
  onClose: () => void;
};

/** Tela cheia: do P3 ao P1, um toque para cada. O vencedor entra por último e maior. */
function Reveal({ gp, ranking, defaults, step, onNext, onClose }: RevealProps) {
  // Ordem da revelação: P3, P2, P1 e, por fim, o resto da classificação.
  const order = ranking.slice(0, 3).sort((a, b) => b.position - a.position);
  const isFull = step >= FULL_STEP;
  const shown = isFull ? ranking : order.slice(0, step + 1);
  const winner = step >= order.length - 1 ? order.at(-1) : undefined;
  const nextLabel =
    step + 1 < STEPS.length
      ? `Revelar ${STEPS[step + 1]}`
      : "Ver a classificação completa";

  return (
    <div
      role="dialog"
      aria-modal
      aria-label={`Pódio do ${gp}`}
      className="fixed inset-0 z-50 flex flex-col bg-night"
    >
      <span aria-hidden className="zebra h-1.5 shrink-0" />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-muted uppercase">
              {isFull ? "Classificação" : "Pódio"}
            </p>
            <h2 className="race text-3xl leading-tight">{gp}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 flex size-11 items-center justify-center text-muted"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center gap-4">
          {winner && (
            <section
              key="winner"
              className="reveal-in flex flex-col items-center gap-3 text-center"
            >
              <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">
                Vencedor
              </p>
              <div className="w-1/2">
                <MiniCard
                  seller={winner.seller}
                  numbers={[winner.numbers]}
                  defaults={defaults}
                />
              </div>
              <p className="race text-3xl leading-tight">
                {winner.seller.name}
              </p>
              <p className="text-sm text-muted">Nota do mês {formatScore(winner.score)}</p>
            </section>
          )}

          <ol className="flex flex-col gap-2">
            {shown
              .filter((row) => row !== winner)
              .sort((a, b) => a.position - b.position)
              .map((row) => (
                <li
                  key={row.seller.id}
                  className="reveal-in chamfer-sm flex items-center gap-3 bg-surface-1 p-3"
                  // Quem ficou fora do pódio entra em cascata, do P4 para baixo.
                  style={{
                    animationDelay:
                      row.position > 3
                        ? `${(row.position - 4) * 60}ms`
                        : undefined,
                  }}
                >
                  <span className="race w-10 text-2xl">P{row.position}</span>
                  <span className="flex-1 font-semibold">
                    {row.seller.name}
                  </span>
                  <span className="race text-2xl tabular-nums">
                    {formatScore(row.score)}
                  </span>
                </li>
              ))}
          </ol>
        </div>

        <div>
          {isFull ? (
            <button
              type="button"
              onClick={onClose}
              className="chamfer-sm h-12 w-full bg-surface-2 font-semibold"
            >
              Fechar
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="chamfer-sm h-12 w-full bg-kerb-red font-semibold text-on-red"
            >
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
