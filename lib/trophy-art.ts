import type { TrophyCategory } from "./trophy-labels";

/** Onde fica a plaquinha do troféu de estatística, em % da imagem: o app escreve a sigla nela. */
type Plate = { left: number; top: number; width: number; height: number };

type TrophySet = {
  event: string;
  /** O primeiro GP (aaaa-mm) com estes troféus. */
  from: string;
  folder: string;
  /** Largura ÷ altura de cada imagem, para a sigla cair em cima da plaquinha. */
  ratio: { cup: number; record: number; stat: number };
  plate: Plate;
};

/**
 * Os troféus de cada evento, feitos no Gemini (decisão do dono em 2026-12-10: cada evento traz os
 * troféus no tema dele). O GP usa o evento mais novo que já tinha começado; antes do primeiro, o primeiro.
 * Imagens recortadas com `scripts/trofeus/recortar.py`.
 */
const TROPHY_SETS: TrophySet[] = [
  {
    event: "Temporada 90",
    from: "0000-00",
    folder: "/trofeus/t90",
    ratio: { cup: 307 / 720, record: 422 / 720, stat: 457 / 720 },
    plate: { left: 13.75, top: 69.6, width: 72.5, height: 19.96 },
  },
];

export type TrophyArt = { src: string; ratio: number; plate?: Plate };

function setFor(month?: string): TrophySet {
  const started = month ? TROPHY_SETS.filter((set) => set.from <= month) : [];
  return started.at(-1) ?? TROPHY_SETS[0];
}

/** A arte do troféu: taça de ouro, prata ou bronze pela posição, a torre do recorde ou a de estatística. */
export function trophyArt(category: TrophyCategory, position: number, month?: string): TrophyArt {
  const set = setFor(month);
  if (category === "record") return { src: `${set.folder}/recorde.webp`, ratio: set.ratio.record };
  if (category === "win" || category === "podium") {
    const metal = category === "win" || position <= 1 ? "ouro" : position === 2 ? "prata" : "bronze";
    return { src: `${set.folder}/${metal}.webp`, ratio: set.ratio.cup };
  }
  return { src: `${set.folder}/estatistica.webp`, ratio: set.ratio.stat, plate: set.plate };
}
