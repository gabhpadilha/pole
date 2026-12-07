import type { Tier, TierId } from "@/lib/garage";

type TierBadgeProps = { tier: Tier; score?: number; size?: "sm" | "md" };

const TIER_METALS: Record<TierId, string> = {
  rua: "linear-gradient(135deg, #8ae3d5 0%, #44b7a6 52%, #24786c 100%)",
  pista: "linear-gradient(135deg, #ffb478 0%, #f57d31 52%, #b0460b 100%)",
  elite: "linear-gradient(135deg, #fff1b3 0%, #f5c542 52%, #a87408 100%)",
};

/** Plaquinha metálica do tier, com gradiente e chanfro suave. */
export function TierBadge({ tier, score, size = "md" }: TierBadgeProps) {
  const box = size === "sm" ? "h-6 text-[11px]" : "h-8 text-sm";
  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-md border border-black/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_12px_rgba(0,0,0,0.55)] ${box}`}
    >
      <span
        className="race flex items-center px-2 font-black tracking-wide leading-none text-night uppercase not-italic"
        style={{ background: TIER_METALS[tier.id] ?? tier.color }}
      >
        {tier.name}
      </span>
      {score !== undefined && (
        <span className="race flex items-center bg-night/95 px-2 leading-none text-white not-italic tabular-nums">
          {score}
        </span>
      )}
    </span>
  );
}
