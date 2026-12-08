import { CarCard } from "@/components/car-card";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { sellers } from "@/lib/data";
import { EVENT_CARS, eventCarFrame } from "@/lib/event-cars";
import { BASE_FRAME } from "@/lib/skins";

export const metadata = { title: "Estúdio · Pole" };

/**
 * Prévia do Estúdio de cartas (fora da navegação). Passo 1 do plano da coleção
 * (`docs/plano-colecao.md`): o par que vem com a conta, a carta base com o hatch.
 */
export default function StudioPage() {
  const defaults = getDefaultSettings();
  const seller = sellers[0];
  const numbers = getAllMonthsNumbers(seller.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Estúdio</h1>
        <p className="text-sm text-muted">Prévia das cartas com carro. Ainda não está no app.</p>
      </div>
      <figure className="mx-auto flex w-full max-w-[17rem] flex-col gap-3">
        <CarCard seller={seller} numbers={numbers} defaults={defaults} frame={BASE_FRAME} carName="Hatch de largada" />
        <figcaption className="text-center text-sm text-muted">Padrão · Largada</figcaption>
      </figure>
      <section className="flex flex-col gap-4">
        <h2 className="race text-xl">Temporada 90 · comuns e raras</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {EVENT_CARS.map((car) => (
            <figure key={car.id} className="flex flex-col gap-2">
              <CarCard seller={seller} numbers={numbers} defaults={defaults} frame={eventCarFrame(car)} carName={car.name} car={car} />
              <figcaption className="text-center text-xs text-muted">
                {car.name} · {car.rarity === "rara" ? "Rara" : "Comum"}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
