import { PoleSymbol, PoleWordmark } from "@/components/brand/pole-logo";
import type { Rarity } from "@/lib/skins";

/**
 * Verso da carta, um por raridade (ideia do `card-back.tsx` do Cancha Club: a carta sobe de costas e a cor do verso
 * entrega a raridade antes de virar). Marca "Grade de largada": placa preta, fio na cor da raridade, quadriculado
 * que se desfaz de baixo para cima, o P grande no meio e o logotipo POLE no pé. Mesma proporção da `FrameSwatch`.
 * `size` é a largura em px.
 */
const LOOKS: Record<Rarity, { plate: [string, string]; rgb: string }> = {
  comum: { plate: ["#1c1c1e", "#000000"], rgb: "170,184,198" },
  rara: { plate: ["#0c1a38", "#000000"], rgb: "86,150,255" },
  epica: { plate: ["#1f0c36", "#000000"], rgb: "184,112,255" },
  lendaria: { plate: ["#3a2205", "#000000"], rgb: "255,173,51" },
};

export function CardBack({ rarity, size = 200 }: { rarity: Rarity; size?: number }) {
  const look = LOOKS[rarity];
  const radius = Math.round(size * 0.1);
  const cell = size * 0.08;
  const checker = `conic-gradient(rgb(${look.rgb}) 25%, transparent 0 50%, rgb(${look.rgb}) 0 75%, transparent 0)`;
  return (
    <span
      aria-hidden
      className="relative block overflow-hidden"
      style={{
        width: size,
        aspectRatio: "5 / 8.3",
        borderRadius: radius,
        background: `linear-gradient(165deg, ${look.plate[0]}, ${look.plate[1]} 62%)`,
        border: `${Math.max(2, Math.round(size * 0.012))}px solid rgba(${look.rgb},.75)`,
        boxShadow: `0 0 28px rgba(${look.rgb},.35)`,
      }}
    >
      {/* Quadriculado na cor da raridade, forte no pé e sumindo para cima. */}
      <span
        className="absolute inset-0"
        style={{
          backgroundImage: checker,
          backgroundSize: `${cell}px ${cell}px`,
          backgroundPosition: "0 100%",
          opacity: 0.5,
          maskImage: "linear-gradient(to top, black 0%, rgba(0,0,0,.35) 22%, transparent 48%)",
        }}
      />
      {/* Luz da raridade atrás do P. */}
      <span
        className="absolute inset-0"
        style={{ background: `radial-gradient(55% 32% at 50% 44%, rgba(${look.rgb},.32), transparent 70%)` }}
      />
      {/* Moldura interna fina. */}
      <span
        className="absolute"
        style={{ inset: size * 0.05, borderRadius: radius * 0.6, border: `1px solid rgba(${look.rgb},.35)` }}
      />
      <span className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 text-white" style={{ height: size * 0.5 }}>
        <PoleSymbol className="h-full w-auto" title="" />
      </span>
      <span className="absolute left-1/2 -translate-x-1/2 text-white" style={{ bottom: size * 0.14, width: size * 0.38 }}>
        <PoleWordmark className="h-auto w-full" title="" flag={false} />
      </span>
      {/* Brilho metalizado na diagonal. */}
      <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent_32%,rgba(255,255,255,0.1)_44%,transparent_56%)]" />
    </span>
  );
}
