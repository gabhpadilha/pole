import { type OwnedCar, getTier } from "@/lib/garage";

type CarArtProps = {
  car: OwnedCar;
  /** Cor do vendedor; a arte final de cada carro vem do Gemini. */
  paint: string;
  locked?: boolean;
  className?: string;
};

/** Carro de lado, provisório: só a silhueta, na cor do vendedor. */
export function CarArt({ car, paint, locked = false, className = "" }: CarArtProps) {
  // Tiers mais altos deixam o carro mais baixo e agressivo; o número do carro varia o desenho.
  const level = getTier(car.tier).level * 2 + (Number(car.id.at(-1)) || 0) % 2;
  const roof = 20 + (5 - level) * 2;
  return (
    <svg viewBox="0 0 200 70" className={className} role="img" aria-label={locked ? `${car.name}, bloqueado` : car.name}>
      <ellipse cx={100} cy={62} rx={92} ry={5} fill="#000" opacity={0.35} />
      <g opacity={locked ? 0.35 : 1}>
        <path
          d={`M10 50 L18 ${38 - level} L60 ${34 - level} L84 ${roof} L126 ${roof - 2} L150 32 L188 ${36 + level} L194 48 L190 52 L10 52 Z`}
          fill={locked ? "var(--color-line)" : paint}
          stroke="var(--color-pit)"
          strokeWidth={1.5}
        />
        <path d={`M88 ${roof + 4} L124 ${roof + 2} L140 33 L86 34 Z`} fill="var(--color-night)" opacity={0.85} />
        {!locked && <path d="M20 44 L188 44" stroke="#ffffff" strokeWidth={3} opacity={0.6} />}
        {[50, 155].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={52} r={12} fill="var(--color-pit)" />
            <circle cx={cx} cy={52} r={5} fill="#93a0ba" />
          </g>
        ))}
      </g>
    </svg>
  );
}
