import { STATS } from "@/lib/score";
import { trophyArt } from "@/lib/trophy-art";
import type { TrophyCategory } from "@/lib/trophy-labels";

const CUP_COLOR: Record<string, string> = { win: "text-gold", podium: "text-silver", podium3: "text-bronze", record: "text-kerb-red" };

type TrophyEmblemProps = {
  category: TrophyCategory;
  /** 1, 2 ou 3: a cor e o número da taça do pódio. */
  position?: number;
  className?: string;
  /** Mostra a arte do troféu do evento (nos tamanhos grandes). Sem isso, o desenho pequeno. */
  art?: boolean;
  /** O GP do troféu (aaaa-mm): escolhe os troféus do evento daquele mês. */
  month?: string;
};

/**
 * O troféu. Grande, é a arte do Gemini do evento (na de estatística, a sigla vai escrita na
 * plaquinha). Pequeno (ícone de filtro e de resumo), é o desenho em SVG, que se lê melhor.
 */
export function TrophyEmblem({ category, position = 1, className = "size-16", art = false, month }: TrophyEmblemProps) {
  const stat = STATS.find((item) => item.key === category);
  if (art) {
    const { src, ratio, plate } = trophyArt(category, position, month);
    return (
      <span aria-hidden className={`${className} flex items-center justify-center`}>
        <span className="@container relative max-h-full max-w-full" style={{ aspectRatio: ratio, height: ratio < 1 ? "100%" : undefined, width: ratio >= 1 ? "100%" : undefined }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- arte pequena e já otimizada em WebP */}
          <img src={src} alt="" className="size-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]" />
          {plate && stat && (
            <span
              className="race absolute flex items-center justify-center text-[17cqw] leading-none text-gold"
              style={{ left: `${plate.left}%`, top: `${plate.top}%`, width: `${plate.width}%`, height: `${plate.height}%` }}
            >
              {stat.short}
            </span>
          )}
        </span>
      </span>
    );
  }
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
