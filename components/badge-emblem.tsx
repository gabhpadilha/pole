import {
  Award,
  CarFront,
  Cog,
  Crown,
  Flame,
  Goal,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { BadgeIcon, BadgeTier } from "@/lib/badges";

const ICONS: Record<BadgeIcon, LucideIcon> = {
  car: CarFront,
  gear: Cog,
  target: Goal,
  trophy: Trophy,
  podium: Award,
  flame: Flame,
  crown: Crown,
};

const METAL: Record<BadgeTier, string> = {
  bronze: "metal-bronze",
  silver: "metal-silver",
  gold: "metal-gold",
};

type BadgeEmblemProps = {
  icon: BadgeIcon;
  tier: BadgeTier;
  earned: boolean;
  size?: "sm" | "lg";
};

/** Emblema hexagonal de metal. Apagado enquanto não foi ganho. */
export function BadgeEmblem({ icon, tier, earned, size = "lg" }: BadgeEmblemProps) {
  const Icon = ICONS[icon];
  const box = size === "lg" ? "size-16" : "size-8";
  const glyph = size === "lg" ? "size-7" : "size-4";

  return (
    <span className={`hex relative grid shrink-0 place-items-center ${box} ${earned ? METAL[tier] : "bg-line"}`}>
      <span className={`hex grid place-items-center ${earned ? "bg-night/25" : "bg-surface-1"} size-[86%]`}>
        <Icon
          className={`${glyph} ${earned ? "text-ink drop-shadow-[0_1px_0_rgba(0,0,0,0.5)]" : "text-muted/70"}`}
          strokeWidth={1.75}
          strokeLinecap="square"
          aria-hidden
        />
      </span>
    </span>
  );
}
