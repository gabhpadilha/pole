import type { ReactNode } from "react";
import { PACK_NAMES, type Pack } from "@/lib/economy";
import { RARITY_RGB, type Rarity } from "@/lib/skins";

/**
 * Capa do pacote, feita em código (ideia do `pack-cover.tsx` do Cancha Club): uma arte só, usada na vitrine, em "Meus pacotes"
 * e na abertura. Fita VHS dos anos 90: tampa com zebra, linhas de varredura e o nome em `race-retro`. Escala pela largura da capa
 * (unidades `cqw`), então serve de 30 a 260 px. O que muda por pacote é a cor, o nome e o selo.
 */

/** Altura da tampa (a parte que voa na abertura), em % da capa. */
export const PACK_CAP_PERCENT = 14.4;

type PackArt = {
  /** Cor de destaque em "r,g,b". */
  rgb: string;
  from: string;
  to: string;
  /** Nome grande da capa. */
  name: string;
  caption: string;
  label: string;
  /** Nome do pacote nas listas. */
  title: string;
};

/** Fundo de cada raridade: a cor dela escurecida. */
const RARITY_BG: Record<Rarity, { from: string; to: string }> = {
  comum: { from: "#2a3038", to: "#0f1215" },
  rara: { from: "#0f2552", to: "#060c1c" },
  epica: { from: "#2e1250", to: "#10061c" },
  lendaria: { from: "#4a2a06", to: "#180d02" },
};

/** Os dados visuais de qualquer pacote do Box: a cor é a da raridade do carro que vem. */
export function packArt(pack: Pack): PackArt {
  const { rarity } = pack;
  const gift = pack.price === 0;
  return {
    rgb: RARITY_RGB[rarity],
    ...RARITY_BG[rarity],
    name: PACK_NAMES[rarity],
    caption: "1 carro com a carta",
    label: pack.id.startsWith("podio-") ? "Prêmio do GP" : gift ? "Boas-vindas" : "Pacote",
    title: pack.name,
  };
}

/** Serrilhado do corte da tampa: o mesmo desenho na tampa e no corpo, para encaixarem. */
function tearEdge(): string[] {
  const points: string[] = [];
  for (let x = 0; x <= 100; x += 5) {
    const y = x % 10 === 0 ? PACK_CAP_PERCENT : PACK_CAP_PERCENT - 1.4;
    points.push(`${x}% ${y}%`);
  }
  return points;
}

/** Serrilhado de cima em % (sem `cqw` dentro do `clip-path`). */
const CRIMP =
  "0% 1.7%,5% 0,10% 1.7%,15% 0,20% 1.7%,25% 0,30% 1.7%,35% 0,40% 1.7%,45% 0,50% 1.7%,55% 0,60% 1.7%,65% 0,70% 1.7%,75% 0,80% 1.7%,85% 0,90% 1.7%,95% 0,100% 1.7%";

const CLIP_ALL = `polygon(${CRIMP},100% 100%,0% 100%)`;
const CLIP_CAP = `polygon(${CRIMP},${[...tearEdge()].reverse().join(",")})`;
const CLIP_BODY = `polygon(${tearEdge().join(",")},100% 100%,0% 100%)`;

/** Linhas de varredura de fita VHS, em SVG (caixa 21 x 32, a proporção da capa). */
function Scanlines() {
  const lines: string[] = [];
  for (let y = 0.4; y < 32; y += 0.7) lines.push(`M0 ${y.toFixed(1)}H21`);
  return (
    <svg aria-hidden viewBox="0 0 21 32" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d={lines.join("")} fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="0.22" />
    </svg>
  );
}

/** Brilho de papel metalizado na diagonal. */
function Sheen() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-[linear-gradient(118deg,transparent_30%,rgba(255,255,255,0.12)_42%,transparent_54%,transparent_66%,rgba(255,255,255,0.07)_72%,transparent_80%)]"
    />
  );
}

type PackCoverProps = {
  pack: Pack;
  className?: string;
  /** `cap` e `body` desenham só a tampa ou só o corpo (a abertura separa as duas). */
  part?: "all" | "cap" | "body";
};

/** A capa inteira (proporção 21:32). O tamanho vem de `className` (largura ou altura). */
export function PackCover({ pack, className = "", part = "all" }: PackCoverProps) {
  const art = packArt(pack);
  return <PackCoverBase art={art} className={className} part={part} />;
}

function PackCoverBase({ art, className, part }: { art: PackArt; className: string; part: "all" | "cap" | "body" }) {
  const { rgb } = art;
  const inset = `${PACK_CAP_PERCENT + 3.5}% 5.5% 4.5% 5.5%`;
  const clip = part === "cap" ? CLIP_CAP : part === "body" ? CLIP_BODY : CLIP_ALL;
  const body: ReactNode = (
    <>
      {/* Tampa: faixa escura com a zebra no pé e a emenda embaixo. */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: `${PACK_CAP_PERCENT}%`, background: "linear-gradient(180deg, rgba(255,255,255,.1), rgba(0,0,0,.28))" }}
      />
      <div
        className="zebra absolute inset-x-0 opacity-90"
        style={{ top: `${PACK_CAP_PERCENT - 4.2}%`, height: "2.6cqw" }}
      />
      <div className="absolute inset-x-0" style={{ top: `${PACK_CAP_PERCENT}%`, height: "0.7cqw", background: `rgba(${rgb},.55)` }} />
      {/* Moldura fina da parte de baixo. */}
      <div className="absolute rounded-[2cqw]" style={{ inset, border: `0.7cqw solid rgba(${rgb},.5)` }} />
      <div className="absolute flex flex-col items-center justify-center text-center" style={{ inset, gap: "3.4cqw" }}>
        <span className="race-retro leading-none" style={{ fontSize: "17cqw", color: `rgb(${rgb})`, letterSpacing: "0.02em" }}>
          POLE<span className="text-white">.</span>
        </span>
        <div className="flex flex-col items-center @max-[90px]:hidden" style={{ gap: "3cqw" }}>
          <span
            className="race-retro leading-none whitespace-nowrap text-white uppercase"
            style={{ fontSize: art.name.length > 9 ? "11cqw" : art.name.length > 6 ? "14cqw" : "17cqw" }}
          >
            {art.name}
          </span>
          <span className="leading-none font-medium tracking-wide text-white/75 uppercase" style={{ fontSize: "5.2cqw" }}>
            {art.caption}
          </span>
          <span
            className="rounded-full leading-none font-semibold tracking-wider uppercase"
            style={{
              fontSize: "4.6cqw",
              padding: "1.6cqw 3.6cqw",
              color: `rgb(${rgb})`,
              background: `rgba(${rgb},.12)`,
              border: `0.5cqw solid rgba(${rgb},.45)`,
            }}
          >
            {art.label}
          </span>
        </div>
      </div>
      <Scanlines />
      <Sheen />
    </>
  );
  return (
    <div aria-hidden className={`@container relative aspect-[21/32] shrink-0 ${className}`}>
      <div
        className="absolute inset-0"
        style={{ clipPath: clip, background: `linear-gradient(165deg, ${art.from} 0%, ${art.to} 62%, ${art.from} 100%)` }}
      >
        {body}
      </div>
    </div>
  );
}
