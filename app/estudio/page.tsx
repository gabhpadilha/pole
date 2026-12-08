import { CarCard } from "@/components/car-card";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { sellers } from "@/lib/data";
import { COMMON_FRAMES, EDITIONS, editionFrames } from "@/lib/skins";

export const metadata = { title: "Estúdio · Pole" };

/** O nome de cada carro (provisório, até o dono batizar). */
const CAR_NAMES = { comum: "Hatch 85", rara: "Cupê Preparado", epica: "Touring Largo", lendaria: "Protótipo V8" } as const;

/**
 * Prévia do Estúdio de cartas (fora da navegação): a carta com o carro nas 4 raridades,
 * com as molduras da edição de Natal (e uma comum), para o dono aprovar antes de trocar.
 */
export default function StudioPage() {
  const defaults = getDefaultSettings();
  const seller = sellers[0];
  const numbers = getAllMonthsNumbers(seller.id);
  const natal = EDITIONS.find((edition) => edition.id === "natal") ?? EDITIONS[0];
  const [rara, , epica, lendaria] = editionFrames(natal, 2026);
  const comum = COMMON_FRAMES.find((frame) => frame.id === "c-zebra-vermelha") ?? COMMON_FRAMES[0];
  const frames = [comum, rara, epica, lendaria];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Estúdio</h1>
        <p className="text-sm text-muted">Prévia: a carta com o carro, nas 4 raridades. Ainda não está no app.</p>
      </div>
      <div className="grid grid-cols-1 gap-16 sm:grid-cols-2 lg:grid-cols-4">
        {frames.map((frame) => (
          <figure key={frame.id} className="mx-auto flex w-full max-w-[17rem] flex-col gap-3">
            <CarCard seller={seller} numbers={numbers} defaults={defaults} frame={frame} carName={CAR_NAMES[frame.rarity]} />
            <figcaption className="text-center text-sm text-muted">{frame.name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
