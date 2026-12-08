import { RetroCard } from "@/components/retro-card";
import { SellerCard } from "@/components/seller-card";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { sellers } from "@/lib/data";

export const metadata = { title: "Estúdio · Pole" };

/** Notas fixas só para mostrar os três materiais lado a lado. */
const PREVIEWS = [
  { label: "Rua", score: 64 },
  { label: "Pista", score: 74 },
  { label: "Elite", score: 87 },
];

/**
 * Página de prévia do Estúdio de cartas (fora da navegação): a carta retrô
 * nos três tiers, ao lado da carta de hoje, para o dono aprovar antes de trocar.
 */
export default function StudioPage() {
  const defaults = getDefaultSettings();
  const seller = sellers[0];
  const numbers = getAllMonthsNumbers(seller.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Estúdio</h1>
        <p className="text-sm text-muted">Prévia da carta retrô. Ainda não está no app.</p>
      </div>
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {PREVIEWS.map(({ label, score }) => (
          <figure key={label} className="mx-auto flex w-full max-w-[20rem] flex-col gap-3">
            <RetroCard seller={seller} numbers={numbers} defaults={defaults} previewScore={score} />
            <figcaption className="text-center text-sm text-muted">Retrô · {label}</figcaption>
          </figure>
        ))}
        <figure className="mx-auto flex w-full max-w-[20rem] flex-col gap-3">
          <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          <figcaption className="text-center text-sm text-muted">Carta de hoje</figcaption>
        </figure>
      </div>
    </div>
  );
}
