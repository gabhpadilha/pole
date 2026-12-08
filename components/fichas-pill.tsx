import { Coins } from "lucide-react";

const fichasFormatter = new Intl.NumberFormat("pt-BR");

/** Saldo de fichas, na linha do título do Box. */
export function FichasPill({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span
      aria-label={`${fichasFormatter.format(value)} fichas`}
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-1 py-1.5 pr-3 pl-2.5 ${className}`}
    >
      <Coins aria-hidden className="size-4 text-kerb-red" strokeWidth={2} />
      <span className="race text-lg leading-none tabular-nums">{fichasFormatter.format(value)}</span>
      <span className="text-xs text-muted">fichas</span>
    </span>
  );
}
