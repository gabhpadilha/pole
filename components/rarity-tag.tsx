import { RARITIES, type Rarity } from "@/lib/skins";

/** Cores das raridades. Ouro do pódio é só do pódio: a lendária usa um âmbar próprio. */
export const RARITY_STYLE: Record<Rarity, { text: string; bg: string; glow: string | null }> = {
  comum: { text: "#b4bccb", bg: "rgba(152,160,176,0.16)", glow: null },
  rara: { text: "#6aaeff", bg: "rgba(59,130,246,0.18)", glow: null },
  epica: { text: "#d0a2ff", bg: "rgba(168,85,247,0.2)", glow: "0 0 22px rgba(168,85,247,0.55)" },
  lendaria: { text: "#ffad33", bg: "rgba(255,140,0,0.2)", glow: "0 0 26px rgba(255,150,20,0.6)" },
};

export function RarityTag({ rarity }: { rarity: Rarity }) {
  const style = RARITY_STYLE[rarity];
  return (
    <span
      className="inline-flex h-5 items-center rounded-full px-2 text-xs font-bold tracking-wide uppercase"
      style={{ color: style.text, backgroundColor: style.bg }}
    >
      {RARITIES[rarity].label}
    </span>
  );
}
