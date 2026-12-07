"use client";

import { useEffect, useState } from "react";
import { LAP_SQUARES } from "@/lib/data";
import type { StandingRow } from "@/lib/standings";
import {
  TRACK,
  apexes,
  offsetPoint,
  trackHeading,
  trackPath,
  trackPoint,
} from "@/lib/track";
import { liveryFill } from "@/components/livery";
import { TopCar } from "@/components/top-car";

type RaceBoardProps = {
  rows: StandingRow[];
  /** Casas que dão insígnia, com o metal de cada uma. */
  milestones: { square: number; tier: "bronze" | "silver" | "gold"; label: string }[];
  caption: string;
};

const HALF_ROAD = TRACK.road / 2;
const DURATION = 1500;
const STAGGER = 110;

function easeOut(x: number) {
  return 1 - (1 - x) ** 4;
}

function laneOffsets(count: number): number[] {
  if (count <= 1) return [0];
  if (count === 2) return [-12, 12];
  return [-16, 0, 16];
}

/** Hexágono de raio `r` em volta de (0, 0). */
function hexPoints(r: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    return `${(r * Math.cos(angle)).toFixed(1)},${(r * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

function Checkered({ t }: { t: number }) {
  const center = trackPoint(t);
  const angle = trackHeading(t);
  const cells = 9;
  const cell = TRACK.road / cells;
  return (
    <g transform={`translate(${center.x} ${center.y}) rotate(${angle})`}>
      {Array.from({ length: cells * 2 }, (_, index) => {
        const column = index % cells;
        const row = Math.floor(index / cells);
        return (
          <rect
            key={index}
            x={-HALF_ROAD + column * cell}
            y={-cell + row * cell}
            width={cell}
            height={cell}
            fill={(column + row) % 2 === 0 ? "var(--color-ink)" : "var(--color-pit)"}
          />
        );
      })}
    </g>
  );
}

function CheckeredLabel({ t, label }: { t: number; label: string }) {
  const center = trackPoint(t);
  return (
    <text
      x={center.x}
      y={center.y + (t === 0 ? 30 : -18)}
      textAnchor="middle"
      className="race"
      fontSize={12}
      fill="var(--color-ink)"
    >
      {label}
    </text>
  );
}

export function RaceBoard({ rows, milestones, caption }: RaceBoardProps) {
  // Começa com todo mundo na largada; o efeito leva cada carro até a casa dele.
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = DURATION + STAGGER * rows.length;
    if (reduce) {
      const frame = requestAnimationFrame(() => setProgress(total));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      setProgress(elapsed);
      if (elapsed < total) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rows]);

  const groups = new Map<number, StandingRow[]>();
  for (const row of rows) {
    const square = Math.min(row.squares, LAP_SQUARES);
    groups.set(square, [...(groups.get(square) ?? []), row]);
  }

  // Ordem de largada: o último colocado sai primeiro, o líder fecha o pelotão.
  const cars = rows
    .map((row) => {
      const square = Math.min(row.squares, LAP_SQUARES);
      const group = groups.get(square) ?? [row];
      const lane = laneOffsets(group.length)[group.indexOf(row)] ?? 0;
      const order = rows.length - row.position;
      const local = Math.min(1, Math.max(0, (progress - order * STAGGER) / DURATION));
      const t = (square / LAP_SQUARES) * easeOut(local);
      return { row, t, lane, point: offsetPoint(t, lane), heading: trackHeading(t) };
    })
    .reverse();

  const leaderId = rows[0]?.seller.id;

  return (
    <figure className="relative -mx-4 overflow-hidden">
      <div>
        <svg
          viewBox={`0 0 ${TRACK.width} ${TRACK.height}`}
          className="mx-auto block h-auto w-full max-w-[420px]"
          role="img"
          aria-label={caption}
        >
          <defs>
            <linearGradient id="metal-bronze" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f0b27a" />
              <stop offset="0.5" stopColor="#d08c4e" />
              <stop offset="1" stopColor="#7a4a22" />
            </linearGradient>
            <linearGradient id="metal-silver" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.5" stopColor="#c5cedb" />
              <stop offset="1" stopColor="#6c7891" />
            </linearGradient>
            <linearGradient id="metal-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff1b3" />
              <stop offset="0.5" stopColor="#f5c542" />
              <stop offset="1" stopColor="#9a6b06" />
            </linearGradient>
            <filter id="underglow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>

          {/* Acostamento, asfalto e textura */}
          <path d={trackPath()} fill="none" stroke="var(--color-pit)" strokeWidth={TRACK.road + 14} strokeLinecap="round" />
          <path d={trackPath()} fill="none" stroke="var(--color-asphalt)" strokeWidth={TRACK.road} />
          <path d={trackPath()} fill="none" stroke="var(--color-asphalt)" strokeWidth={TRACK.road} filter="url(#grain)" />
          <path d={trackPath(0, 1, -HALF_ROAD + 3)} fill="none" stroke="var(--color-ink)" strokeOpacity={0.55} strokeWidth={1.5} />
          <path d={trackPath(0, 1, HALF_ROAD - 3)} fill="none" stroke="var(--color-ink)" strokeOpacity={0.55} strokeWidth={1.5} />

          {/* Zebra por fora de cada curva */}
          {apexes().map(({ t, side }) => {
            const from = Math.max(0.01, t - 0.07);
            const to = Math.min(0.99, t + 0.07);
            const offset = side * (HALF_ROAD + 4);
            return (
              <g key={t}>
                <path d={trackPath(from, to, offset, 40)} fill="none" stroke="var(--color-kerb-white)" strokeWidth={7} />
                <path d={trackPath(from, to, offset, 40)} fill="none" stroke="var(--color-kerb-red)" strokeWidth={7} strokeDasharray="7 7" />
              </g>
            );
          })}

          {/* Casas: uma faixa por casa e o número ao lado */}
          {Array.from({ length: LAP_SQUARES - 1 }, (_, index) => {
            const square = index + 1;
            const t = square / LAP_SQUARES;
            const a = offsetPoint(t, -HALF_ROAD + 4);
            const b = offsetPoint(t, HALF_ROAD - 4);
            const isMilestone = milestones.some((item) => item.square === square);
            const center = trackPoint(t);
            const labelSide = center.x > TRACK.width / 2 ? 1 : -1;
            const label = offsetPoint(t, labelSide * (HALF_ROAD + 16));
            return (
              <g key={square}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="var(--color-ink)"
                  strokeOpacity={isMilestone ? 0.5 : 0.16}
                  strokeWidth={isMilestone ? 2 : 1.5}
                  strokeDasharray={isMilestone ? undefined : "4 4"}
                />
                {!isMilestone && (
                  <text
                    x={label.x}
                    y={label.y + 4}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={600}
                    fill="var(--color-muted)"
                    className="tabular-nums"
                  >
                    {square}
                  </text>
                )}
              </g>
            );
          })}

          {/* Casas que dão insígnia */}
          {milestones
            .filter((item) => item.square < LAP_SQUARES)
            .map((item) => {
              const t = item.square / LAP_SQUARES;
              const center = trackPoint(t);
              const side = center.x > TRACK.width / 2 ? 1 : -1;
              const spot = offsetPoint(t, side * (HALF_ROAD + 26));
              return (
                <g key={item.square} transform={`translate(${spot.x} ${spot.y})`}>
                  <polygon points={hexPoints(17)} fill={`url(#metal-${item.tier})`} />
                  <polygon points={hexPoints(14)} fill="var(--color-night)" fillOpacity={0.35} />
                  <text y={5} textAnchor="middle" className="race" fontSize={13} fill="var(--color-ink)">
                    {item.label}
                  </text>
                </g>
              );
            })}

          <Checkered t={0} />
          <Checkered t={1} />
          <CheckeredLabel t={0} label="Largada" />
          <CheckeredLabel t={1} label="Bandeirada" />
          {milestones
            .filter((item) => item.square === LAP_SQUARES)
            .map((item) => {
              const top = offsetPoint(1, HALF_ROAD + 30);
              return (
                <g key="finish" transform={`translate(${top.x} ${top.y})`}>
                  <polygon points={hexPoints(17)} fill={`url(#metal-${item.tier})`} />
                  <polygon points={hexPoints(14)} fill="var(--color-night)" fillOpacity={0.35} />
                  <text y={5} textAnchor="middle" className="race" fontSize={13} fill="var(--color-ink)">
                    {item.label}
                  </text>
                </g>
              );
            })}

          {/* Carros: luz neon embaixo, o carro e a placa com o número */}
          {cars.map(({ row, point, heading }) => (
            <g key={row.seller.id} transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}>
              <ellipse
                rx={10}
                ry={15}
                transform={`rotate(${heading.toFixed(1)})`}
                fill={liveryFill(row.seller.livery)}
                opacity={row.seller.id === leaderId ? 0.9 : 0.55}
                filter="url(#underglow)"
              />
              <g transform={`rotate(${heading.toFixed(1)}) scale(0.82)`}>
                <TopCar livery={row.seller.livery} />
              </g>
              <g transform="translate(0 -24)">
                <rect x={-14} y={-9} width={28} height={16} rx={2} fill="var(--color-pit)" stroke={liveryFill(row.seller.livery)} strokeWidth={1.5} />
                <text y={3.5} textAnchor="middle" className="race" fontSize={10} fill="var(--color-ink)">
                  {row.seller.raceNumber}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
