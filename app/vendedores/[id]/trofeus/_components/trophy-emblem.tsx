import { STATS } from "@/lib/score";
import type { TrophyCategory } from "@/lib/trophy-labels";

const CUP_COLOR: Record<string, string> = { win: "text-gold", podium: "text-silver", podium3: "text-bronze", record: "text-kerb-red" };

type TrophyEmblemProps = {
  category: TrophyCategory;
  /** 1, 2 ou 3: a cor e o número da taça do pódio. */
  position?: number;
  className?: string;
};

/**
 * Emblema provisório do troféu, desenhado em SVG. Quando chegarem as artes do Gemini de cada
 * campanha, a imagem entra aqui no lugar do desenho (tarefa 4).
 */
export function TrophyEmblem({ category, position = 1, className = "size-16" }: TrophyEmblemProps) {
  const stat = STATS.find((item) => item.key === category);
  if (stat) {
    return (
      <svg viewBox="0 0 64 64" className={`${className} text-ink`} aria-hidden>
        <path d="M32 4 56 14v18c0 14-10 23-24 28C18 55 8 46 8 32V14Z" className="fill-surface-2 stroke-current" strokeWidth="2.5" />
        <path d="M32 11 50 18.5V32c0 10.5-7.5 17.5-18 21.5C21.5 49.5 14 42.5 14 32V18.5Z" className="fill-none stroke-kerb-red" strokeWidth="1.5" />
        <text x="32" y="37" textAnchor="middle" className="race fill-current text-[12px]">
          {stat.short}
        </text>
      </svg>
    );
  }

  const color = category === "podium" && position === 3 ? CUP_COLOR.podium3 : CUP_COLOR[category];
  const mark = category === "record" ? "★" : category === "win" ? "1" : String(position);
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${color}`} aria-hidden>
      <path d="M18 8h28v14c0 9-6 16-14 16s-14-7-14-16Z" className="fill-current" />
      <path d="M18 13H9v4c0 6 4 10 10 11M46 13h9v4c0 6-4 10-10 11" className="fill-none stroke-current" strokeWidth="3" />
      <path d="M28 38h8v8h-8Z" className="fill-current" />
      <path d="M20 46h24l3 10H17Z" className="fill-current" />
      <text x="32" y="28" textAnchor="middle" className="race fill-night text-[14px]">
        {mark}
      </text>
    </svg>
  );
}
