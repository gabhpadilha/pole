import { Suspense } from "react";
import { CarCard } from "@/components/car-card";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { getMe } from "@/lib/current-seller";
import { getSellers } from "@/lib/store";
import { EVENT_CARS, eventCarFrame } from "@/lib/event-cars";
import { BASE_FRAME } from "@/lib/skins";

export const metadata = { title: "Estúdio · Pole" };

/**
 * Prévia do Estúdio de cartas (fora da navegação). Passo 1 do plano da coleção
 * (`docs/plano-colecao.md`): o par que vem com a conta, a carta base com o hatch.
 */
export default function StudioPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="race-retro text-3xl leading-tight">Estúdio</h1>
        <p className="text-sm text-muted">Prévia das cartas com carro. Ainda não está no app.</p>
      </div>
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <Studio />
      </Suspense>
    </div>
  );
}

async function Studio() {
  const seller = (await getMe()) ?? getSellers()[0];
  if (!seller) return <p className="text-base text-muted">Cadastre um vendedor para ver as cartas.</p>;
  const defaults = getDefaultSettings();
  const numbers = getAllMonthsNumbers(seller.id);

  return (
    <>
      <figure className="mx-auto flex w-full max-w-[17rem] flex-col gap-3">
        <CarCard seller={seller} numbers={numbers} defaults={defaults} frame={BASE_FRAME} carName="Hatch de largada" />
        <figcaption className="text-center text-sm text-muted">Padrão · Largada</figcaption>
      </figure>
      <section className="flex flex-col gap-4">
        <h2 className="race-retro text-xl">Temporada 90 · comuns e raras</h2>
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
    </>
  );
}
