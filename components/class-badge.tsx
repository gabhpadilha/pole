import type { GarageCar } from "@/lib/garage";

type ClassBadgeProps = { car: GarageCar; score?: number; size?: "sm" | "md" };

/** Plaquinha de classe, como no Forza: a letra na cor da classe e a nota ao lado. */
export function ClassBadge({ car, score, size = "md" }: ClassBadgeProps) {
  const box = size === "sm" ? "h-6 text-sm" : "h-8 text-lg";
  return (
    <span className={`inline-flex shrink-0 overflow-hidden rounded-sm border border-white/80 ${box}`}>
      <span
        className="race flex aspect-square items-center justify-center leading-none text-night not-italic"
        style={{ background: car.color }}
      >
        {car.carClass}
      </span>
      {score !== undefined && (
        <span className="race flex items-center bg-night px-1.5 leading-none text-white not-italic tabular-nums">
          {score}
        </span>
      )}
    </span>
  );
}
