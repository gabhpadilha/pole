/**
 * O tabuleiro: uma estrada sinuosa que sobe a tela, da largada (embaixo)
 * à bandeirada (em cima). `t` vai de 0 (largada) a 1 (casa final).
 */

export const TRACK = {
  width: 360,
  height: 660,
  /** Largura do asfalto. */
  road: 54,
  top: 56,
  bottom: 612,
  /** Quanto a estrada vai para os lados. */
  swing: 108,
  /** Quantas meias-curvas ela faz. */
  bends: 2.5,
} as const;

export type Point = { x: number; y: number };

const span = TRACK.bottom - TRACK.top;
const phase = TRACK.bends * Math.PI;

/* A curva é desenhada por um parâmetro bruto `u`. Para as casas ficarem
   com o mesmo tamanho nas retas e nas curvas, `t` é a fração do comprimento
   da pista, convertida em `u` por uma tabela. */

function rawPoint(u: number): Point {
  return {
    x: TRACK.width / 2 + TRACK.swing * Math.sin(u * phase),
    y: TRACK.bottom - u * span,
  };
}

function rawDerivative(u: number): Point {
  return { x: TRACK.swing * phase * Math.cos(u * phase), y: -span };
}

const SAMPLES = 600;
const arcTable: number[] = (() => {
  const table = [0];
  let previous = rawPoint(0);
  for (let index = 1; index <= SAMPLES; index += 1) {
    const point = rawPoint(index / SAMPLES);
    table.push(table[index - 1]! + Math.hypot(point.x - previous.x, point.y - previous.y));
    previous = point;
  }
  const total = table[SAMPLES]!;
  return table.map((value) => value / total);
})();

function uFromArc(t: number): number {
  const target = Math.min(1, Math.max(0, t));
  let low = 0;
  let high = SAMPLES;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (arcTable[middle]! < target) low = middle;
    else high = middle;
  }
  const start = arcTable[low]!;
  const end = arcTable[high]!;
  const fraction = end === start ? 0 : (target - start) / (end - start);
  return (low + fraction) / SAMPLES;
}

function arcFromU(u: number): number {
  const position = Math.min(1, Math.max(0, u)) * SAMPLES;
  const low = Math.floor(position);
  const high = Math.min(SAMPLES, low + 1);
  return arcTable[low]! + (arcTable[high]! - arcTable[low]!) * (position - low);
}

/** Arredonda para o SVG do servidor e o do navegador saírem iguais. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export function trackPoint(t: number): Point {
  const point = rawPoint(uFromArc(t));
  return { x: round(point.x), y: round(point.y) };
}

/** Direção da estrada em `t`, em graus (0 = para cima). */
export function trackHeading(t: number): number {
  const d = rawDerivative(uFromArc(t));
  return round((Math.atan2(d.y, d.x) * 180) / Math.PI + 90);
}

/** Vetor unitário perpendicular à estrada (para a direita de quem dirige). */
export function trackNormal(t: number): Point {
  const d = rawDerivative(uFromArc(t));
  const length = Math.hypot(d.x, d.y);
  return { x: -d.y / length, y: d.x / length };
}

export function offsetPoint(t: number, offset: number): Point {
  const point = trackPoint(t);
  const normal = trackNormal(t);
  return { x: round(point.x + normal.x * offset), y: round(point.y + normal.y * offset) };
}

/** Caminho SVG de `from` a `to`, deslocado `offset` para o lado. */
export function trackPath(from = 0, to = 1, offset = 0, steps = 160): string {
  const points: string[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const t = from + ((to - from) * index) / steps;
    const point = offsetPoint(t, offset);
    points.push(`${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
  }
  return `M ${points.join(" L ")}`;
}

/** Ápices das curvas: onde a zebra aparece. */
export function apexes(): { t: number; side: 1 | -1 }[] {
  const result: { t: number; side: 1 | -1 }[] = [];
  for (let k = 0; ; k += 1) {
    const u = (0.5 + k) / TRACK.bends;
    if (u > 1) break;
    const t = arcFromU(u);
    // Na curva para a direita, a zebra fica por fora (esquerda), e vice-versa.
    result.push({ t, side: k % 2 === 0 ? -1 : 1 });
  }
  return result;
}
