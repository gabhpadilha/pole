import type { Tier } from "@/lib/garage";

type TierBadgeProps = { tier: Tier; score?: number; size?: "sm" | "md" };

/** Plaquinha do tier, como a classe no Forza: o nome na cor do tier e a nota ao lado. */
export function TierBadge({ tier, score, size = "md" }: TierBadgeProps) {
  const box = size === "sm" ? "h-6 text-xs" : "h-8 text-sm";
  return (
    <span className={`inline-flex shrink-0 overflow-hidden rounded-sm border border-white/80 ${box}`}>
      <span
        className="race flex items-center px-1.5 leading-none text-night uppercase not-italic"
        style={{ background: tier.color }}
      >
        {tier.name}
      </span>
      {score !== undefined && (
        <span className="race flex items-center bg-night px-1.5 leading-none text-white not-italic tabular-nums">
          {score}
        </span>
      )}
    </span>
  );
}
