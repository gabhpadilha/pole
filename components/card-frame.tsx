import type { CSSProperties, ReactNode } from "react";
import { RARITY_STYLE } from "@/components/rarity-tag";
import type { Frame } from "@/lib/skins";

/** O fundo (o "anel") de cada padrão. As cores vêm do dado, então o desenho é por `style`. */
function ringStyle(frame: Frame): CSSProperties {
  const [a, b] = frame.colors;
  switch (frame.pattern) {
    case "liso":
      return { background: a };
    case "zebra":
      return { backgroundImage: `repeating-linear-gradient(45deg, ${a} 0 9px, ${b} 9px 18px)` };
    case "xadrez":
      return {
        backgroundColor: b,
        backgroundImage: `conic-gradient(${a} 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0)`,
        backgroundSize: "12px 12px",
      };
    case "listras":
      return { backgroundImage: `repeating-linear-gradient(0deg, ${a} 0 5px, ${b} 5px 10px)` };
    case "faixa":
      return { background: a };
    case "pontilhado":
      return {
        backgroundColor: a,
        backgroundImage: `radial-gradient(${b} 1.6px, transparent 2.2px)`,
        backgroundSize: "9px 9px",
      };
    case "vhs":
      return {
        backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.32) 0 1px, transparent 1px 3px), linear-gradient(135deg, ${a}, ${b})`,
      };
    case "cromo":
      return { backgroundImage: "linear-gradient(135deg, #ffffff, #c5cedb 35%, #6c7891 60%, #e8edf5 85%, #9aa5bb)" };
    case "base":
      return { backgroundImage: "linear-gradient(160deg, #e8edf5, #8b95a8 30%, #3a414e 55%, #c5cedb 80%, #6c7891)" };
    case "ouro":
      return {
        backgroundImage: `linear-gradient(135deg, #fff1b3, #f0b429 35%, #9a6b06 60%, #ffe38a 85%, #c88a0a)`,
      };
  }
}

function shadowOf(frame: Frame): string | undefined {
  const parts: string[] = [];
  if (frame.pattern === "vhs") parts.push("2px 0 0 rgba(0,240,255,0.45)", "-2px 0 0 rgba(255,40,100,0.45)");
  const glow = RARITY_STYLE[frame.rarity].glow;
  if (glow) parts.push(glow);
  return parts.length ? parts.join(", ") : undefined;
}

/** Detalhes por cima do anel (faixa do meio, acentos do ouro). */
function Overlay({ frame, inset, width }: { frame: Frame; inset: number; width: number }) {
  const [a, b] = frame.colors;
  if (frame.pattern === "faixa") {
    return <span aria-hidden className="pointer-events-none absolute" style={{ inset, border: `${width}px solid ${b}`, borderRadius: "inherit" }} />;
  }
  if (frame.pattern === "ouro") {
    return (
      <span
        aria-hidden
        className="pointer-events-none absolute"
        style={{ inset, border: `${width}px solid ${a}`, borderRadius: "inherit", opacity: 0.85 }}
      />
    );
  }
  return null;
}

type CardFrameProps = { frame: Frame | null | undefined; children: ReactNode; className?: string };

/** Moldura em volta da carta. Sem moldura, devolve a carta como está. */
export function CardFrame({ frame, children, className = "" }: CardFrameProps) {
  if (!frame) return <>{children}</>;
  return (
    <div className={`relative ${className}`}>
      <div className="relative rounded-[32px] p-1.5" style={{ ...ringStyle(frame), boxShadow: shadowOf(frame) }}>
        <Overlay frame={frame} inset={2} width={2} />
        <div className="relative">{children}</div>
      </div>
      {frame.stamp && (
        <span
          className="absolute bottom-0 left-1/2 flex h-6 -translate-x-1/2 translate-y-1/2 items-center rounded-full border bg-night px-2.5 text-xs font-bold tracking-wide whitespace-nowrap uppercase"
          style={{ borderColor: frame.colors[0], color: "#f7f8fa" }}
        >
          {frame.stamp}
        </span>
      )}
    </div>
  );
}

/** Prévia pequena da moldura, no formato da carta, com o miolo escuro. `size` é a largura em px. */
export function FrameSwatch({ frame, size = 64 }: { frame: Frame; size?: number }) {
  const pad = Math.max(3, Math.round(size * 0.085));
  const radius = Math.round(size * 0.2);
  return (
    <span
      aria-hidden
      className="relative block shrink-0"
      style={{
        width: size,
        aspectRatio: "5 / 8.3",
        padding: pad,
        borderRadius: radius,
        ...ringStyle(frame),
        boxShadow: shadowOf(frame),
      }}
    >
      <Overlay frame={frame} inset={Math.max(1, Math.round(pad / 3))} width={Math.max(1, Math.round(pad / 3))} />
      <span className="relative block size-full bg-night" style={{ borderRadius: Math.max(2, radius - pad) }}>
        <span
          className="absolute inset-x-[18%] top-[16%] h-[34%] rounded-full opacity-60"
          style={{ background: "linear-gradient(180deg, #2c3140, #12141a)" }}
        />
        <span className="absolute inset-x-[18%] bottom-[14%] h-[10%] rounded-sm bg-surface-2" />
      </span>
    </span>
  );
}
