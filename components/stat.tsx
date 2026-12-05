type StatProps = { label: string; value: string; hint?: string };

/** Um número da carreira, grande e com legenda. */
export function Stat({ label, value, hint }: StatProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-1 p-3 shadow-panel">
      <span className="text-xs font-medium text-muted">{label}</span>
      <span className="race whitespace-nowrap text-xl leading-none tabular-nums">{value}</span>
      {hint && <span className="text-xs font-medium text-muted">{hint}</span>}
    </div>
  );
}
