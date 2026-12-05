import { STATS, type StatKey } from "@/lib/score";

type ScoreRadarProps = {
  /** As 5 estatísticas da carta (0 a 100). */
  stats: Record<StatKey, number>;
  /** Média da loja em cada uma, no mesmo GP. */
  storeAverages: Record<StatKey, number>;
  name: string;
};

/** Geometria (viewBox 100 × 96): centro, raio da escala 100 e o raio das etiquetas. */
const CENTER = { x: 50, y: 50 };
const RADIUS = 33;
const LABEL_RADIUS = 43;
const RINGS = [0.25, 0.5, 0.7, 1] as const;

function pointAt(index: number, radius: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / STATS.length;
  return { x: CENTER.x + radius * Math.cos(angle), y: CENTER.y + radius * Math.sin(angle) };
}

function polygon(values: number[]) {
  return values
    .map((value, index) => {
      const { x, y } = pointAt(index, (Math.min(100, Math.max(0, value)) / 100) * RADIUS);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

/** Etiqueta pela regra da escola: abaixo da meta (70) em vermelho, na meta em âmbar, perto do recorde em verde. */
function badgeClass(value: number) {
  if (value >= 85) return "bg-gain text-night";
  if (value >= 70) return "bg-gold text-night";
  return "bg-danger text-night";
}

/**
 * Radar das 5 estatísticas da carta, como o do atleta do Cancha: o vendedor
 * em vermelho e a média da loja tracejada. O anel mais forte é a meta (70).
 * Os mesmos números estão nas barras logo abaixo (nunca só no desenho).
 */
export function ScoreRadar({ stats, storeAverages, name }: ScoreRadarProps) {
  const sellerValues = STATS.map(({ key }) => stats[key]);
  const storeValues = STATS.map(({ key }) => storeAverages[key]);

  return (
    <figure className="relative mx-auto aspect-[100/96] w-full max-w-72">
      <svg viewBox="0 0 100 96" role="img" aria-label={`Radar das estatísticas de ${name}`} className="size-full">
        {RINGS.map((ring) => (
          <polygon
            key={ring}
            points={polygon(STATS.map(() => ring * 100))}
            fill={ring === 1 ? "var(--color-surface-1)" : "none"}
            stroke={ring === 0.7 ? "var(--color-muted)" : "var(--color-line)"}
            strokeWidth={ring === 0.7 ? 0.6 : 0.4}
          />
        ))}
        {STATS.map(({ key }, index) => {
          const end = pointAt(index, RADIUS);
          return <line key={key} x1={CENTER.x} y1={CENTER.y} x2={end.x} y2={end.y} stroke="var(--color-line)" strokeWidth={0.3} />;
        })}
        <polygon points={polygon(storeValues)} fill="none" stroke="var(--color-ink)" strokeOpacity={0.7} strokeWidth={0.7} strokeDasharray="2 1.4" />
        <polygon
          points={polygon(sellerValues)}
          fill="var(--color-kerb-red)"
          fillOpacity={0.3}
          stroke="var(--color-kerb-red)"
          strokeWidth={1}
          strokeLinejoin="round"
        />
      </svg>
      {STATS.map(({ key, short }, index) => {
        const { x, y } = pointAt(index, LABEL_RADIUS);
        const value = Math.round(stats[key]);
        return (
          <div
            key={key}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
            // A posição sai do ângulo de cada ponta.
            style={{ left: `${x}%`, top: `${(y / 96) * 100}%` }}
          >
            <span className="text-xs font-bold text-muted">{short}</span>
            <span className={`race rounded-sm px-1.5 py-0.5 text-sm leading-none not-italic tabular-nums ${badgeClass(value)}`}>
              {value}
            </span>
          </div>
        );
      })}
    </figure>
  );
}
