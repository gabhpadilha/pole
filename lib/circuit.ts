/**
 * Geometria do circuito: um oval (duas retas e duas curvas). A largada fica
 * no meio da reta de baixo e a pista corre para a direita.
 */

export const CIRCUIT = {
  width: 340,
  height: 190,
  centerX: 170,
  centerY: 95,
  /** Raio das curvas, medido na linha do meio da pista. */
  radius: 68,
  /** Comprimento de cada reta. */
  straight: 170,
} as const;

export type Point = { x: number; y: number };

const { centerX, centerY, radius, straight } = CIRCUIT;
const arc = Math.PI * radius;
const perimeter = 2 * straight + 2 * arc;

/** Ponto da linha do meio da pista em `fraction` (0 a 1) de uma volta. */
export function pointOnTrack(fraction: number): Point {
  let distance = (((fraction % 1) + 1) % 1) * perimeter;
  const half = straight / 2;

  if (distance < half) return { x: centerX + distance, y: centerY + radius };
  distance -= half;

  if (distance < arc) {
    const angle = Math.PI / 2 - distance / radius;
    return {
      x: centerX + half + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  }
  distance -= arc;

  if (distance < straight) return { x: centerX + half - distance, y: centerY - radius };
  distance -= straight;

  if (distance < arc) {
    const angle = -Math.PI / 2 - distance / radius;
    return {
      x: centerX - half + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  }
  distance -= arc;

  return { x: centerX - half + distance, y: centerY + radius };
}

/** Vetor que aponta para fora da pista em `fraction`. */
export function outwardNormal(fraction: number): Point {
  const point = pointOnTrack(fraction);
  const half = straight / 2;
  if (point.x > centerX + half) {
    const dx = point.x - (centerX + half);
    const dy = point.y - centerY;
    const length = Math.hypot(dx, dy) || 1;
    return { x: dx / length, y: dy / length };
  }
  if (point.x < centerX - half) {
    const dx = point.x - (centerX - half);
    const dy = point.y - centerY;
    const length = Math.hypot(dx, dy) || 1;
    return { x: dx / length, y: dy / length };
  }
  return { x: 0, y: point.y > centerY ? 1 : -1 };
}

/** Caminho SVG do oval, para desenhar a pista. */
export function trackPath(): string {
  const half = straight / 2;
  const left = centerX - half;
  const right = centerX + half;
  const top = centerY - radius;
  const bottom = centerY + radius;
  return [
    `M ${left} ${bottom}`,
    `L ${right} ${bottom}`,
    `A ${radius} ${radius} 0 0 0 ${right} ${top}`,
    `L ${left} ${top}`,
    `A ${radius} ${radius} 0 0 0 ${left} ${bottom}`,
    "Z",
  ].join(" ");
}
