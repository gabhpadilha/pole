import { type OwnedCar, getTier } from "@/lib/garage";

type CarArtProps = {
  car: OwnedCar;
  /** Cor da carroceria; por padrão, a do tier do carro. */
  paint?: string;
  locked?: boolean;
  className?: string;
};

/**
 * Carro de lado: a cor base é a do tier do carro; a raridade (Rua, Pista, Elite)
 * adiciona faixas, aerofólio, saias e acabamento das rodas.
 */
export function CarArt({ car, paint: paintProp, locked = false, className = "" }: CarArtProps) {
  const paint = paintProp ?? getTier(car.tier).color;
  const tierLevel = getTier(car.tier).level; // 0 = Rua, 1 = Pista, 2 = Elite
  const variant = (Number(car.id.at(-1)) || 0) % 2;
  const level = tierLevel * 2 + variant;
  const roof = 20 + (5 - level) * 2;
  const isPista = tierLevel === 1;
  const isElite = tierLevel === 2;

  return (
    <svg viewBox="0 0 200 70" className={className} role="img" aria-label={locked ? `${car.name}, bloqueado` : car.name}>
      <ellipse cx={100} cy={62} rx={92} ry={5} fill="#000" opacity={0.38} />
      <g opacity={locked ? 0.35 : 1}>
        {/* Aerofólio traseiro: Pista ganha asa esportiva; Elite ganha asa GT alta */}
        {isPista && (
          <path d={`M14 ${37 - level} L20 ${29 - level} L34 ${29 - level} L30 ${35 - level} Z`} fill="var(--color-pit)" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.8} />
        )}
        {isElite && (
          <g>
            <path d={`M14 ${37 - level} L12 ${21 - level} L17 ${21 - level} L21 ${36 - level} Z`} fill="var(--color-pit)" />
            <path d={`M6 ${20 - level} L34 ${22 - level} L32 ${25 - level} L8 ${23 - level} Z`} fill="#f5c542" stroke="var(--color-pit)" strokeWidth={0.9} />
          </g>
        )}

        {/* Carroceria base na cor do tier do carro */}
        <path
          d={`M10 50 L18 ${38 - level} L60 ${34 - level} L84 ${roof} L126 ${roof - 2} L150 32 L188 ${36 + level} L194 48 L190 52 L10 52 Z`}
          fill={locked ? "var(--color-line)" : paint}
          stroke="var(--color-pit)"
          strokeWidth={1.5}
        />

        {/* Splitter dianteiro e saia lateral de carbono no Elite */}
        {isElite && !locked && (
          <>
            <path d="M180 51 L197 50 L195 53 L178 53 Z" fill="#f5c542" />
            <path d="M64 51 L141 51" stroke="var(--color-pit)" strokeWidth={3} />
          </>
        )}

        {/* Vidros */}
        <path d={`M88 ${roof + 4} L124 ${roof + 2} L140 33 L86 34 Z`} fill="var(--color-night)" opacity={0.88} />

        {/* Faixas de personalização conforme a raridade */}
        {!locked && tierLevel === 0 && (
          <path d="M22 45 L184 45" stroke="#ffffff" strokeWidth={1.5} opacity={0.3} />
        )}
        {!locked && isPista && (
          <>
            <path d="M18 42 L188 42" stroke="#ffffff" strokeWidth={3} opacity={0.8} />
            <path d="M24 46 L184 46" stroke="var(--color-pit)" strokeWidth={1.6} opacity={0.55} />
          </>
        )}
        {!locked && isElite && (
          <>
            <path d="M16 41 L188 41" stroke="#f5c542" strokeWidth={2.5} opacity={0.95} />
            <path d="M20 45 L186 45" stroke="#ffffff" strokeWidth={1.8} opacity={0.85} />
            <path d="M84 36 L142 36" stroke="#f5c542" strokeWidth={1.2} opacity={0.8} />
          </>
        )}

        {/* Rodas: Rua (liga escura), Pista (prata esportiva), Elite (aro dourado) */}
        {[50, 155].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={52} r={12} fill="var(--color-pit)" />
            <circle
              cx={cx}
              cy={52}
              r={isElite ? 7.5 : isPista ? 6.5 : 5}
              fill="none"
              stroke={locked ? "#6c7891" : isElite ? "#f5c542" : isPista ? "#e2e8f0" : "#7c8594"}
              strokeWidth={isElite ? 2.2 : 1.6}
            />
            <circle cx={cx} cy={52} r={2.5} fill={locked ? "#6c7891" : isElite ? "#f5c542" : "#cbd5e1"} />
          </g>
        ))}
      </g>
    </svg>
  );
}
