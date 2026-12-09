import type { ReactNode } from "react";
import { PACK_NAMES, type Pack } from "@/lib/economy";
import { RARITY_RGB, type Rarity } from "@/lib/skins";
import { PoleSymbol, PoleWordmark } from "@/components/brand/pole-logo";

/**
 * Capa do pacote, feita em código (ideia do `pack-cover.tsx` do Cancha Club): uma arte só, usada na vitrine, em "Meus pacotes"
 * e na abertura. Marca "Grade de largada": papel preto metalizado, tampa quadriculada, o logo POLE no alto e o P gigante
 * na cor da raridade saindo pela direita. Escala pela largura da capa (unidades `cqw`), então serve de 30 a 260 px.
 * O que muda por pacote é a cor da raridade, o nome e o selo.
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
  /** O lendário ganha o P mais aceso. */
  legendary: boolean;
};

/** Fundo de cada raridade: a cor dela escurecida. */
const RARITY_BG: Record<Rarity, { from: string; to: string }> = {
  comum: { from: "#1c1c1e", to: "#121214" },
  rara: { from: "#0c1a38", to: "#05090f" },
  epica: { from: "#1f0c36", to: "#08040e" },
  lendaria: { from: "#3a2205", to: "#100a02" },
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
    legendary: rarity === "lendaria",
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

/** Brilho de papel metalizado na diagonal. */
function Sheen() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-[linear-gradient(118deg,transparent_30%,rgba(255,255,255,0.1)_42%,transparent_54%,transparent_66%,rgba(255,255,255,0.06)_72%,transparent_80%)]"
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
  const clip = part === "cap" ? CLIP_CAP : part === "body" ? CLIP_BODY : CLIP_ALL;
  const body: ReactNode = (
    <>
      {/* Tampa: a bandeira quadriculada, escurecendo para baixo, e a emenda na cor da raridade. */}
      <div className="checker absolute inset-x-0 top-0" style={{ height: `${PACK_CAP_PERCENT}%`, backgroundSize: "7cqw 7cqw" }} />
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: `${PACK_CAP_PERCENT}%`, background: "linear-gradient(180deg, rgba(0,0,0,.15), rgba(0,0,0,.75))" }}
      />
      <div className="absolute inset-x-0" style={{ top: `${PACK_CAP_PERCENT}%`, height: "0.9cqw", background: `rgb(${rgb})` }} />

      {/* O P gigante saindo pela direita, com a luz da raridade por trás. */}
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(70% 45% at 78% 52%, rgba(${rgb},.28), transparent 70%)` }}
      />
      <div className="absolute" style={{ top: "24%", right: "-22%", height: "64%", aspectRatio: "34 / 40", color: `rgba(${rgb},${art.legendary ? ".34" : ".22"})` }}>
        <PoleSymbol flag={false} className="size-full" title="" />
      </div>

      {/* Marca no alto, nome e selo embaixo, tudo alinhado à esquerda. */}
      <div className="absolute text-white" style={{ top: `${PACK_CAP_PERCENT + 6}%`, left: "9%", width: "46%" }}>
        <PoleWordmark className="h-auto w-full" title="" />
      </div>
      <div className="absolute flex flex-col items-start @max-[90px]:hidden" style={{ left: "9%", right: "9%", bottom: "11%", gap: "2.6cqw" }}>
        <span className="leading-none font-semibold text-white/70" style={{ fontSize: "5.4cqw" }}>
          {art.label}
        </span>
        <span
          className="race leading-[0.9] whitespace-nowrap"
          style={{ fontSize: art.name.length > 6 ? "15cqw" : "18cqw", color: `rgb(${rgb})` }}
        >
          {art.name}
        </span>
        <span className="leading-none font-medium text-white/80" style={{ fontSize: "5.4cqw" }}>
          {art.caption}
        </span>
      </div>

      {/* Pé: a faixa da raridade com a escada quadriculada, como a base do P. */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: "4cqw", background: `rgb(${rgb})` }} />
      {[0, 1].map((row) =>
        [0, 1, 2, 3, 4, 5, 6, 7].map((col) =>
          (col + row) % 2 === 0 ? null : (
            <span
              key={`${row}-${col}`}
              className="absolute"
              style={{
                width: "3cqw",
                height: "3cqw",
                left: `${col * 3}cqw`,
                bottom: `${4 + row * 3}cqw`,
                background: `rgb(${rgb})`,
                opacity: 1 - col * 0.12 - row * 0.2,
              }}
            />
          ),
        ),
      )}
      <Sheen />
    </>
  );
  return (
    <div aria-hidden className={`@container relative aspect-[21/32] shrink-0 ${className}`}>
      <div
        className="absolute inset-0"
        style={{ clipPath: clip, background: `linear-gradient(165deg, ${art.from} 0%, #000 58%, ${art.to} 100%)` }}
      >
        {body}
      </div>
    </div>
  );
}
