import { liveryFill } from "./livery";

/**
 * Carro visto de cima, apontando para cima. Desenhado em volta de (0, 0)
 * para poder girar no sentido da estrada.
 */
export function TopCar({ livery }: { livery: number }) {
  const paint = liveryFill(livery);
  return (
    <g>
      {/* Pneus */}
      <rect x={-11} y={-12} width={4} height={7} rx={1} fill="var(--color-pit)" />
      <rect x={7} y={-12} width={4} height={7} rx={1} fill="var(--color-pit)" />
      <rect x={-11} y={5} width={4} height={8} rx={1} fill="var(--color-pit)" />
      <rect x={7} y={5} width={4} height={8} rx={1} fill="var(--color-pit)" />
      {/* Carroceria */}
      <path
        d="M -8 -15 Q 0 -19 8 -15 L 9 13 Q 0 17 -9 13 Z"
        fill={paint}
        stroke="var(--color-pit)"
        strokeWidth={1}
      />
      {/* Para-brisa e vidro traseiro */}
      <path d="M -6 -6 Q 0 -9 6 -6 L 5 -1 L -5 -1 Z" fill="var(--color-night)" opacity={0.85} />
      <path d="M -5 7 L 5 7 L 6 10 Q 0 12 -6 10 Z" fill="var(--color-night)" opacity={0.7} />
      {/* Faixa no capô */}
      <rect x={-1.2} y={-16} width={2.4} height={9} fill="#ffffff" opacity={0.55} />
      {/* Faróis */}
      <rect x={-7} y={-16} width={3} height={1.6} rx={0.8} fill="#fff6c8" />
      <rect x={4} y={-16} width={3} height={1.6} rx={0.8} fill="#fff6c8" />
    </g>
  );
}
