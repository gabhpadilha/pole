import { Crown, Trophy as TrophyIcon } from "lucide-react";
import { formatMoney, gpName, pluralize } from "@/lib/format";
import type { Trophy } from "@/lib/trophies";

const MEDAL = ["text-gold", "text-silver", "text-bronze"];

function title(trophy: Trophy) {
  const race = trophy.race === "cars" ? "carros" : "acessórios";
  if (trophy.kind === "store-record") return `Recorde da loja em ${race}`;
  if (trophy.kind === "win") return `Vencedor em ${race}`;
  return `P${trophy.position} em ${race}`;
}

function value(trophy: Trophy) {
  return trophy.race === "cars"
    ? pluralize(trophy.value, "carro", "carros")
    : formatMoney(trophy.value);
}

/** Uma conquista da galeria. O recorde da loja leva a zebra no topo. */
export function TrophyCard({ trophy }: { trophy: Trophy }) {
  const isRecord = trophy.kind === "store-record";
  const Icon = isRecord ? Crown : TrophyIcon;
  const color = isRecord ? "text-gold" : (MEDAL[trophy.position - 1] ?? "text-ink");

  return (
    <li className="relative flex flex-col gap-2 overflow-hidden rounded-lg bg-surface-1 p-3 pt-4 shadow-panel">
      {isRecord && <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />}
      <Icon className={`size-6 ${color}`} strokeWidth={1.5} strokeLinecap="square" aria-hidden />
      <span className="text-sm font-semibold leading-snug">{title(trophy)}</span>
      <span className="text-xs font-medium text-muted">{gpName(trophy.month)}</span>
      <span className="race mt-auto text-lg leading-none tabular-nums">{value(trophy)}</span>
    </li>
  );
}
