import type { ReactNode } from "react";
import { type Pack, isSlipstreamPack } from "@/lib/economy";
import { EDITIONS } from "@/lib/skins";

/**
 * Capa do pacote, feita em código (ideia do `pack-cover.tsx` do Cancha Club): uma arte só, usada na vitrine, em "Meus pacotes"
 * e na abertura. Fita VHS dos anos 90: tampa com zebra, linhas de varredura e o nome em `race`. Escala pela largura da capa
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

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16)) as [number, number, number];
}

function luminance([r, g, b]: [number, number, number]): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** Mistura a cor com preto: `amount` 0 deixa a cor, 1 deixa preto. */
function darken(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex).map((channel) => Math.round(channel * (1 - amount)));
  return `rgb(${r}, ${g}, ${b})`;
}

function editionArt(pack: Pack): PackArt {
  const match = /^edicao-([a-z]+)-(\d{4})$/.exec(pack.id);
  const edition = EDITIONS.find((item) => item.id === match?.[1]) ?? EDITIONS[0];
  const year = match?.[2] ?? "";
  // Edição de cor escura (Black Nitro) usa o apoio como destaque.
  const [main, accent] = edition.colors;
  const accentHex = luminance(hexToRgb(main)) < 0.25 ? accent : main;
  return {
    rgb: hexToRgb(accentHex).join(","),
    from: darken(accentHex, 0.72),
    to: darken(accentHex, 0.93),
    name: edition.stampName,
    caption: pack.description,
    label: `${edition.stampName} ${year}`,
    title: pack.name,
  };
}

/** Os dados visuais de qualquer pacote do Box. */
export function packArt(pack: Pack): PackArt {
  if (isSlipstreamPack(pack)) {
    return {
      rgb: "251,146,60",
      from: "#3d1c08",
      to: "#140803",
      name: "Lendário",
      caption: "3 molduras · 1 lendária",
      label: "Vácuo completo",
      title: pack.name,
    };
  }
  if (pack.id.startsWith("podio-")) {
    return {
      rgb: "245,197,66",
      from: "#3a2f10",
      to: "#15100a",
      name: pack.name.match(/P\d/)?.[0] ?? "Pódio",
      caption: pack.guaranteed === "epica" ? "1 épica garantida" : "1 rara garantida",
      label: "Prêmio do pódio",
      title: "Pacote do pódio",
    };
  }
  if (pack.id.startsWith("edicao-")) return editionArt(pack);
  return {
    rgb: "232,32,42",
    from: "#3a0d10",
    to: "#120405",
    name: "Largada",
    caption: "1 rara garantida",
    label: "Boas-vindas",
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
        <span className="race leading-none" style={{ fontSize: "17cqw", color: `rgb(${rgb})`, letterSpacing: "0.02em" }}>
          POLE<span className="text-white">.</span>
        </span>
        <div className="flex flex-col items-center @max-[90px]:hidden" style={{ gap: "3cqw" }}>
          <span
            className="race leading-none whitespace-nowrap text-white uppercase"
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
