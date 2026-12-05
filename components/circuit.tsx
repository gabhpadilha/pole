import { LAP_SQUARES } from "@/lib/data";
import { CIRCUIT, outwardNormal, pointOnTrack, trackPath } from "@/lib/circuit";
import type { StandingRow } from "@/lib/standings";
import { liveryFill, liveryTextFill } from "./livery";

type CircuitProps = {
  rows: StandingRow[];
  /** Texto no miolo da pista, ex.: "1 casa = 1 carro". */
  legend: string;
  caption: string;
};

/** Deslocamento lateral de quem divide a casa: um por dentro, outro por fora. */
const LANE_OFFSETS: Record<number, number[]> = {
  1: [0],
  2: [-8, 8],
  3: [-10, 0, 10],
};

/** Carros agrupados por casa, para quem divide a casa não ficar escondido. */
function placeCars(rows: StandingRow[]) {
  const bySquare = new Map<number, StandingRow[]>();
  for (const row of rows) {
    const square = row.squares % LAP_SQUARES;
    const group = bySquare.get(square) ?? [];
    group.push(row);
    bySquare.set(square, group);
  }

  return [...bySquare.entries()].flatMap(([square, group]) =>
    group.map((row, index) => {
      const fraction = square / LAP_SQUARES;
      const point = pointOnTrack(fraction);
      const normal = outwardNormal(fraction);
      const lanes = LANE_OFFSETS[Math.min(group.length, 3)] ?? [0];
      const offset = lanes[index % lanes.length] ?? 0;
      return {
        row,
        x: point.x + normal.x * offset,
        y: point.y + normal.y * offset,
      };
    }),
  );
}

export function Circuit({ rows, legend, caption }: CircuitProps) {
  const path = trackPath();
  const start = pointOnTrack(0);
  const ticks = Array.from({ length: LAP_SQUARES }, (_, index) =>
    pointOnTrack(index / LAP_SQUARES),
  );
  // O líder é desenhado por último, para ficar por cima.
  const cars = placeCars([...rows].reverse());
  const liveId = rows.find((row) => row.gained > 0)?.seller.id;

  return (
    <figure className="relative">
      <svg
        viewBox={`-12 -12 ${CIRCUIT.width + 24} ${CIRCUIT.height + 24}`}
        className="h-auto w-full"
        role="img"
        aria-label={caption}
      >
        <path d={path} fill="none" stroke="var(--color-line)" strokeWidth={34} />
        <path d={path} fill="none" stroke="var(--color-surface-2)" strokeWidth={30} />

        {ticks.map((tick, index) => (
          <circle
            key={index}
            cx={tick.x}
            cy={tick.y}
            r={1.6}
            fill="var(--color-muted)"
            opacity={0.6}
          />
        ))}

        {/* Largada e chegada: faixa quadriculada. */}
        <g transform={`translate(${start.x - 4} ${start.y - 15})`}>
          {Array.from({ length: 10 }, (_, index) => (
            <rect
              key={index}
              x={(index % 2) * 4}
              y={Math.floor(index / 2) * 6}
              width={4}
              height={6}
              fill={index % 2 === Math.floor(index / 2) % 2 ? "var(--color-ink)" : "var(--color-night)"}
            />
          ))}
        </g>

        <text
          x={CIRCUIT.centerX}
          y={CIRCUIT.centerY - 6}
          textAnchor="middle"
          className="race"
          fontSize={19}
          fill="var(--color-ink)"
        >
          {legend}
        </text>
        <text
          x={CIRCUIT.centerX}
          y={CIRCUIT.centerY + 16}
          textAnchor="middle"
          fontSize={12}
          fontWeight={500}
          fill="var(--color-muted)"
        >
          Volta completa: {LAP_SQUARES} casas
        </text>

        {cars.map(({ row, x, y }) => {
          const isLive = row.seller.id === liveId;
          return (
            <g
              key={row.seller.id}
              transform={`translate(${x} ${y})`}
              className="transition-transform duration-500 ease-race"
            >
              {isLive && (
                <rect
                  x={-17}
                  y={-10}
                  width={34}
                  height={20}
                  rx={10}
                  fill="none"
                  stroke="var(--color-kerb-red)"
                  strokeWidth={2}
                  className="drop-shadow-[0_0_8px_rgba(225,37,47,0.6)]"
                />
              )}
              <rect
                x={-14}
                y={-7}
                width={28}
                height={14}
                rx={7}
                fill={liveryFill(row.seller.livery)}
                stroke="var(--color-night)"
                strokeWidth={1.5}
              />
              <text
                y={4}
                textAnchor="middle"
                className="race"
                fontSize={10}
                fill={liveryTextFill(row.seller.livery)}
              >
                {row.seller.raceNumber}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
