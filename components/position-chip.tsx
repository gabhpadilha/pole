const PODIUM = [
  "bg-gold text-on-bright shadow-[0_0_14px_rgba(245,197,66,0.28)]",
  "bg-silver text-on-bright",
  "bg-bronze text-on-bright",
];

/** Selo arredondado de posição (P1, P2…). Ouro, prata e bronze só no pódio. */
export function PositionChip({ position }: { position: number }) {
  const color = PODIUM[position - 1] ?? "bg-white/6 text-muted ring-1 ring-white/10";
  return (
    <span className={`inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
      <span className="text-xs font-extrabold tracking-tight tabular-nums">P{position}</span>
    </span>
  );
}
