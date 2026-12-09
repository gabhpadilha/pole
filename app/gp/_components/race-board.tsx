"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { LAP_SQUARES } from "@/lib/constants";
import type { StandingRow } from "@/lib/standings";
import {
  TRACK,
  apexes,
  offsetPoint,
  trackHeading,
  trackPath,
  trackPoint,
} from "@/lib/track";
import { carImage } from "@/lib/car-art";
import { eventCarForFrame, eventCarImage } from "@/lib/event-cars";

type RaceBoardProps = {
  rows: StandingRow[];
  /** Casas que dão insígnia, com o metal de cada uma. */
  milestones: { square: number; tier: "bronze" | "silver" | "gold"; label: string }[];
  caption: string;
  /** Quem está usando o aparelho: o balão dele ganha o destaque e o "VOCÊ". */
  meId?: string;
};

/** O carro de cada piloto na pista: o par que ele ativou na Garagem; sem par, o hatch de largada. */
function trackCarImage(equipped: string | null): string {
  const car = eventCarForFrame(equipped);
  return car ? eventCarImage(car, "cima") : carImage("comum", "cima");
}

/** O carro na pista (as artes de cima têm cerca de 1 de largura para 1,9 de altura). */
const CAR_W = 18;
const CAR_H = 34;
/** Balão com a foto acima do carro. */
const BALLOON_R = 12;
const BALLOON_UP = 34;
/** Espaço que cada balão ocupa, a partir do centro do círculo: a placa do número fica embaixo. */
const BALLOON_HALF_W = 15;
const BALLOON_TOP = -BALLOON_R - 3;
/** O seu balão tem o "VOCÊ" em cima. */
const BALLOON_TOP_ME = -BALLOON_R - 16;
const BALLOON_BOTTOM = BALLOON_R + 13;
/** Meia largura das placas de nota (70, 80, 100) ao lado da pista. */
const MARKER_HALF = 19;

type Point = { x: number; y: number };
type Box = { x: number; y: number; top: number; bottom: number; half: number };

/** Quanto duas caixas se sobrepõem; negativo em qualquer eixo = não encostam. */
function overlap(a: Box, b: Box) {
  const dx = b.x - a.x;
  const aTop = a.y + a.top;
  const aBottom = a.y + a.bottom;
  const bTop = b.y + b.top;
  const bBottom = b.y + b.bottom;
  const dy = (bTop + bBottom) / 2 - (aTop + aBottom) / 2;
  return {
    x: a.half + b.half - Math.abs(dx),
    y: Math.min(aBottom, bBottom) - Math.max(aTop, bTop),
    dx,
    dy,
  };
}

/**
 * Afasta os balões que se encostam: cada par que se sobrepõe é empurrado pelo lado de
 * menor sobreposição (lado a lado ou um acima do outro), e uma mola leve puxa cada balão
 * de volta para cima do seu carro. Os balões também desviam das placas de nota. A haste
 * estica até o carro.
 */
function spreadBalloons(
  anchors: (Point & { isMe: boolean })[],
  markers: Point[],
  width: number,
  height: number,
): Point[] {
  const boxes: Box[] = anchors.map((a) => ({
    x: a.x,
    y: a.y,
    top: a.isMe ? BALLOON_TOP_ME : BALLOON_TOP,
    bottom: BALLOON_BOTTOM,
    half: BALLOON_HALF_W,
  }));
  const fixed: Box[] = markers.map((m) => ({ ...m, top: -MARKER_HALF, bottom: MARKER_HALF, half: MARKER_HALF }));
  for (let step = 0; step < 80; step++) {
    if (step < 60) {
      boxes.forEach((box, i) => {
        box.x += (anchors[i].x - box.x) * 0.04;
        box.y += (anchors[i].y - box.y) * 0.04;
      });
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const o = overlap(boxes[i], boxes[j]);
        if (o.x <= 0 || o.y <= 0) continue;
        if (o.x < o.y) {
          const push = (o.x / 2) * (o.dx === 0 ? (i % 2 ? 1 : -1) : Math.sign(o.dx));
          boxes[i].x -= push;
          boxes[j].x += push;
        } else {
          const push = (o.y / 2) * (o.dy === 0 ? 1 : Math.sign(o.dy));
          boxes[i].y -= push;
          boxes[j].y += push;
        }
      }
      for (const marker of fixed) {
        const o = overlap(marker, boxes[i]);
        if (o.x <= 0 || o.y <= 0) continue;
        if (o.x < o.y) boxes[i].x += o.x * (o.dx === 0 ? 1 : Math.sign(o.dx));
        else boxes[i].y += o.y * (o.dy === 0 ? 1 : Math.sign(o.dy));
      }
    }
    for (const box of boxes) {
      box.x = Math.min(width - BALLOON_HALF_W, Math.max(BALLOON_HALF_W, box.x));
      box.y = Math.min(height - box.bottom, Math.max(-box.top, box.y));
    }
  }
  return boxes.map(({ x, y }) => ({ x, y }));
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Onde fica a placa de nota de uma casa: ao lado da pista, para fora da curva. */
function markerSpot(square: number): Point {
  if (square >= LAP_SQUARES) return offsetPoint(1, HALF_ROAD + 30);
  const t = square / LAP_SQUARES;
  const side = trackPoint(t).x > TRACK.width / 2 ? 1 : -1;
  return offsetPoint(t, side * (HALF_ROAD + 26));
}

type BalloonProps = {
  row: StandingRow;
  /** Centro do balão. */
  x: number;
  y: number;
  /** Centro do carro, para onde a haste aponta. */
  car: Point;
  isMe: boolean;
  isLeader: boolean;
  photo: string | null;
};

/** Foto (ou iniciais) num balão acima do carro, com o número embaixo. */
function Balloon({ row, x, y, car, isMe, isLeader, photo }: BalloonProps) {
  const clip = `balloon-${row.seller.id}`;
  const ring = isMe ? "var(--color-kerb-red)" : isLeader ? "url(#metal-gold)" : "var(--color-muted)";
  // A haste sai de baixo da placa e para um pouco antes do centro do carro.
  const fromY = BALLOON_R + 12;
  const toX = car.x - x;
  const toY = car.y - y;
  const length = Math.hypot(toX, toY - fromY);
  const stop = length > 0 ? Math.max(0, (length - 8) / length) : 0;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {/* Haste até o carro */}
      <line
        x1={0}
        y1={fromY}
        x2={(toX * stop).toFixed(1)}
        y2={(fromY + (toY - fromY) * stop).toFixed(1)}
        stroke={ring}
        strokeWidth={1.5}
      />
      <clipPath id={clip}>
        <circle r={BALLOON_R - 1.5} />
      </clipPath>
      <circle r={BALLOON_R + 1} fill="var(--color-pit)" />
      {photo ? (
        <image href={photo} x={-BALLOON_R} y={-BALLOON_R} width={BALLOON_R * 2} height={BALLOON_R * 2} preserveAspectRatio="xMidYMin slice" clipPath={`url(#${clip})`} />
      ) : (
        <>
          <circle r={BALLOON_R - 1.5} fill="var(--color-surface-2)" />
          <text y={3.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--color-ink)">
            {initials(row.seller.name)}
          </text>
        </>
      )}
      <circle r={BALLOON_R - 0.5} fill="none" stroke={ring} strokeWidth={isMe || isLeader ? 2.5 : 1.5} />
      {isMe && (
        <circle r={BALLOON_R - 0.5} fill="none" stroke="var(--color-kerb-white)" strokeWidth={2.5} strokeDasharray="3.5 3.5" />
      )}
      {/* Número de corrida */}
      <g transform={`translate(0 ${BALLOON_R + 2})`}>
        <rect x={-10} y={-1} width={20} height={11} rx={2} fill={isMe ? "var(--color-kerb-red)" : "var(--color-pit)"} stroke={ring} strokeWidth={1} />
        <text y={7.5} textAnchor="middle" className="race tabular-nums" fontSize={8.5} fill="var(--color-ink)">
          {row.seller.raceNumber}
        </text>
      </g>
      {isMe && (
        <text y={-BALLOON_R - 5} textAnchor="middle" className="race" fontSize={9} letterSpacing={1} fill="var(--color-kerb-red)" stroke="var(--color-night)" strokeWidth={3} paintOrder="stroke">
          VOCÊ
        </text>
      )}
    </g>
  );
}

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

/** Caixa de brita por fora da curva, com a barreira de pneus vermelha e branca. */
function GravelTrap({ t, side }: { t: number; side: 1 | -1 }) {
  const from = Math.max(0.005, t - 0.1);
  const to = Math.min(0.995, t + 0.1);
  const tires = Array.from({ length: 22 }, (_, index) => from + ((to - from) * index) / 21);
  return (
    <g>
      <path d={trackPath(from, to, side * (HALF_ROAD + 20), 40)} fill="none" stroke="#3b342a" strokeWidth={26} strokeLinecap="round" />
      <path d={trackPath(from, to, side * (HALF_ROAD + 20), 40)} fill="none" stroke="#3b342a" strokeWidth={26} strokeLinecap="round" filter="url(#grain)" />
      {tires.map((tire, index) => {
        const point = offsetPoint(tire, side * (HALF_ROAD + 37));
        return <circle key={tire} cx={point.x} cy={point.y} r={3.2} fill={index % 2 ? "var(--color-kerb-white)" : "var(--color-kerb-red)"} stroke="var(--color-pit)" strokeWidth={1} />;
      })}
    </g>
  );
}

/** Cores da torcida (fixas, para o servidor e o navegador desenharem igual). */
const CROWD = ["#e8202a", "#f7f8fa", "#f5c542", "#3b82f6", "#98a0b0", "#3dd68c"];

/** Arquibancada na reta final, com a torcida e os flashes das câmeras. */
function Grandstand() {
  const x = 14;
  const y = 92;
  const rows = 4;
  const seats = 16;
  return (
    <g>
      <rect x={x - 4} y={y - 6} width={seats * 7 + 8} height={rows * 8 + 12} rx={3} fill="#161922" stroke="var(--color-line)" />
      {Array.from({ length: rows * seats }, (_, index) => {
        const row = Math.floor(index / seats);
        const seat = index % seats;
        return (
          <circle
            key={index}
            cx={x + seat * 7 + 3.5}
            cy={y + row * 8 + 2}
            r={2.2}
            fill={CROWD[(index * 7 + row * 3) % CROWD.length]}
            opacity={0.75}
          />
        );
      })}
      {[5, 22, 37, 51].map((index, order) => (
        <circle
          key={index}
          cx={x + (index % seats) * 7 + 3.5}
          cy={y + Math.floor(index / seats) * 8 + 2}
          r={3.5}
          fill="#ffffff"
          className="crowd-flash"
          style={{ animationDelay: `${order * 0.8}s` }}
        />
      ))}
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

export function RaceBoard({ rows, milestones, caption, meId }: RaceBoardProps) {
  const myPhoto = rows.find((row) => row.seller.id === meId)?.seller.photoUrl ?? null;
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
  const balloons = spreadBalloons(
    cars.map(({ row, point }) => ({ x: point.x, y: point.y - BALLOON_UP, isMe: row.seller.id === meId })),
    milestones.map((item) => markerSpot(item.square)),
    TRACK.width,
    TRACK.height,
  );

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
            <filter id="car-shadow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <pattern id="grass" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
              <rect width="40" height="20" fill="#0c1610" />
              <rect y="20" width="40" height="20" fill="#0f1c13" />
            </pattern>
            <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
              <stop offset="0.7" stopColor="#07080b" stopOpacity="0" />
              <stop offset="1" stopColor="#07080b" stopOpacity="0.55" />
            </radialGradient>
            <radialGradient id="flood">
              <stop offset="0" stopColor="#fff6dc" stopOpacity="0.14" />
              <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="trail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>

          {/* Cenário: grama cortada em faixas, arquibancada e luz dos refletores */}
          <rect width={TRACK.width} height={TRACK.height} fill="url(#grass)" />
          <Grandstand />
          {apexes().map(({ t, side }) => (
            <GravelTrap key={t} t={t} side={side === 1 ? -1 : 1} />
          ))}

          {/* Acostamento, asfalto e textura */}
          <path d={trackPath()} fill="none" stroke="var(--color-pit)" strokeWidth={TRACK.road + 14} strokeLinecap="round" />
          <path d={trackPath()} fill="none" stroke="var(--color-asphalt)" strokeWidth={TRACK.road} />
          <path d={trackPath()} fill="none" stroke="var(--color-asphalt)" strokeWidth={TRACK.road} filter="url(#grain)" />
          {/* Marcas de pneu escuras nas curvas */}
          {apexes().map(({ t, side }) => (
            <path key={t} d={trackPath(Math.max(0, t - 0.06), Math.min(1, t + 0.06), side * 8, 30)} fill="none" stroke="#15171d" strokeWidth={14} strokeOpacity={0.6} />
          ))}
          <path d={trackPath(0, 1, -HALF_ROAD + 3)} fill="none" stroke="var(--color-ink)" strokeOpacity={0.55} strokeWidth={1.5} />
          <path d={trackPath(0, 1, HALF_ROAD - 3)} fill="none" stroke="var(--color-ink)" strokeOpacity={0.55} strokeWidth={1.5} />

          {/* Movimento: a faixa do meio e os riscos de velocidade correm para trás, em direção à largada */}
          <path
            d={trackPath()}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity={0.28}
            strokeWidth={1.5}
            strokeDasharray="12 12"
            className="track-flow"
            style={{ "--flow": 24, "--flow-time": "0.32s" } as CSSProperties}
          />
          {[-HALF_ROAD + 10, -6, 6, HALF_ROAD - 10].map((offset, index) => (
            <path
              key={offset}
              d={trackPath(0, 1, offset)}
              fill="none"
              stroke="var(--color-ink)"
              strokeOpacity={0.1}
              strokeWidth={1}
              strokeDasharray={`${8 + index * 3} ${52 + index * 9}`}
              className="track-flow"
              style={{ "--flow": 60 + index * 12, "--flow-time": `${0.42 + index * 0.05}s` } as CSSProperties}
            />
          ))}
          {/* Luz dos refletores sobre o asfalto */}
          {[0.12, 0.42, 0.72, 0.95].map((t) => {
            const spot = trackPoint(t);
            return <ellipse key={t} cx={spot.x} cy={spot.y} rx={90} ry={70} fill="url(#flood)" />;
          })}

          {/* Zebra por fora de cada curva */}
          {apexes().map(({ t, side }) => {
            const from = Math.max(0.01, t - 0.07);
            const to = Math.min(0.99, t + 0.07);
            const offset = side * (HALF_ROAD + 4);
            return (
              <g key={t}>
                <path d={trackPath(from, to, offset, 40)} fill="none" stroke="var(--color-kerb-white)" strokeWidth={7} />
                <path
                  d={trackPath(from, to, offset, 40)}
                  fill="none"
                  stroke="var(--color-kerb-red)"
                  strokeWidth={7}
                  strokeDasharray="7 7"
                  className="track-flow"
                  style={{ "--flow": 14, "--flow-time": "0.3s" } as CSSProperties}
                />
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
              const spot = markerSpot(item.square);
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
              const top = markerSpot(item.square);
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

          {/* Carros: a arte de cima de cada um, com sombra no asfalto */}
          {cars.map(({ row, point, heading }) => (
            <g key={row.seller.id} transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${heading.toFixed(1)})`}>
              <rect x={-CAR_W / 2 + 3} y={CAR_H / 2 - 4} width={CAR_W - 6} height={26} rx={4} fill="url(#trail)" className="car-trail" />
              <g className="car-rumble">
              <ellipse rx={CAR_W / 2 + 2} ry={CAR_H / 2 + 1} fill="var(--color-pit)" opacity={0.7} filter="url(#car-shadow)" />
              <image
                href={trackCarImage(row.seller.equipped)}
                x={-CAR_W / 2}
                y={-CAR_H / 2}
                width={CAR_W}
                height={CAR_H}
                preserveAspectRatio="xMidYMid meet"
              />
              </g>
            </g>
          ))}

          {/* Balões por cima de todos os carros; o seu por último, para ficar na frente */}
          {cars
            .map((car, index) => ({ ...car, balloon: balloons[index] }))
            .sort((a, b) => Number(a.row.seller.id === meId) - Number(b.row.seller.id === meId))
            .map(({ row, point, balloon }) => (
              <Balloon
                key={row.seller.id}
                row={row}
                x={balloon.x}
                y={balloon.y}
                car={point}
                isMe={row.seller.id === meId}
                isLeader={row.seller.id === leaderId}
                photo={row.seller.id === meId ? myPhoto : null}
              />
            ))}
          <rect width={TRACK.width} height={TRACK.height} fill="url(#vignette)" pointerEvents="none" />
        </svg>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
