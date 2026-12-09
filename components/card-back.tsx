import type { Rarity } from "@/lib/skins";

/**
 * Verso da carta, um por raridade (ideia do `card-back.tsx` do Cancha Club: a carta sobe de costas e a cor do verso
 * entrega a raridade antes de virar). Aqui: placa escura, fio na cor da raridade, bandeira xadrez, o "POLE." no
 * meio e a zebra no pé. Mesma proporção da `FrameSwatch`. `size` é a largura em px.
 */
const LOOKS: Record<Rarity, { plate: [string, string]; rgb: string; text: string }> = {
  comum: { plate: ["#22272c", "#111417"], rgb: "170,184,198", text: "#cdd6de" },
  rara: { plate: ["#14234f", "#0a1330"], rgb: "86,150,255", text: "#dbe9ff" },
  epica: { plate: ["#2d1559", "#150a2f"], rgb: "184,112,255", text: "#f1dcff" },
  lendaria: { plate: ["#2b1604", "#0b0602"], rgb: "255,173,51", text: "#ffd9a0" },
};

export function CardBack({ rarity, size = 200 }: { rarity: Rarity; size?: number }) {
  const look = LOOKS[rarity];
  const radius = Math.round(size * 0.1);
  return (
    <span
      aria-hidden
      className="relative block overflow-hidden"
      style={{
        width: size,
        aspectRatio: "5 / 8.3",
        borderRadius: radius,
        background: `linear-gradient(160deg, ${look.plate[0]}, ${look.plate[1]})`,
        border: `${Math.max(2, Math.round(size * 0.012))}px solid rgba(${look.rgb},.7)`,
        boxShadow: `0 0 28px rgba(${look.rgb},.35), inset 0 0 36px rgba(${look.rgb},.16)`,
      }}
    >
      {/* Bandeira xadrez fraca, no alto e no pé. */}
      <span
        className="absolute inset-x-[7%] top-[5%] h-[7%] opacity-40"
        style={{
          backgroundColor: "transparent",
          backgroundImage: `conic-gradient(rgb(${look.rgb}) 25%, transparent 0 50%, rgb(${look.rgb}) 0 75%, transparent 0)`,
          backgroundSize: `${size * 0.07}px ${size * 0.07}px`,
        }}
      />
      <span
        className="absolute inset-x-[7%] bottom-[12%] h-[7%] opacity-40"
        style={{
          backgroundImage: `conic-gradient(rgb(${look.rgb}) 25%, transparent 0 50%, rgb(${look.rgb}) 0 75%, transparent 0)`,
          backgroundSize: `${size * 0.07}px ${size * 0.07}px`,
        }}
      />
      <span className="race-retro absolute inset-x-0 top-1/2 -translate-y-1/2 text-center leading-none" style={{ fontSize: size * 0.21, color: look.text }}>
        POLE<span style={{ color: `rgb(${look.rgb})` }}>.</span>
      </span>
      <span className="zebra absolute inset-x-0 bottom-0 h-[4.5%] opacity-90" />
      {/* Linhas de varredura de VHS. */}
      <span
        className="absolute inset-0"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0 1px, transparent 1px 3px)" }}
      />
    </span>
  );
}
