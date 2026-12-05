const PODIUM = ["bg-gold text-on-bright", "bg-silver text-on-bright", "bg-bronze text-on-bright"];

/** Chip inclinado de posição (P1, P2…). Ouro, prata e bronze só no pódio. */
export function PositionChip({ position }: { position: number }) {
  const color = PODIUM[position - 1] ?? "bg-surface-2 text-ink";
  return (
    <span
      className={`inline-flex h-7 w-11 shrink-0 -skew-x-10 items-center justify-center rounded-sm ${color}`}
    >
      <span className="race skew-x-10 text-sm leading-none">P{position}</span>
    </span>
  );
}
