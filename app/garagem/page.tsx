import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { getMe } from "@/lib/current-seller";
import { CURRENT_MONTH } from "@/lib/data";
import { editionFor, editionFrames } from "@/lib/skins";
import { CarCollection } from "./_components/car-collection";
import { FrameCollection } from "./_components/frame-collection";

export const metadata = { title: "Garagem · Pole" };

export default function GaragePage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyGarage />
    </Suspense>
  );
}

async function MyGarage() {
  const me = await getMe();
  if (!me) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="race text-3xl leading-tight">Garagem</h1>
        <Link href="/eu" className="chamfer flex items-center gap-3 bg-surface-1 p-4">
          <UserRound className="size-6 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          <span className="flex flex-1 flex-col">
            <span className="font-semibold">Quem é você?</span>
            <span className="text-sm text-muted">Escolha o seu nome para ver os seus carros.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    );
  }
  const { edition, year } = editionFor(CURRENT_MONTH);
  // Épicas e lendárias ainda são molduras avulsas da edição, até os pares delas chegarem.
  const rareEdition = editionFrames(edition, year).filter((frame) => frame.rarity === "epica" || frame.rarity === "lendaria");
  return (
    <div className="flex flex-col gap-8">
      <CarCollection seller={me} numbers={getAllMonthsNumbers(me.id)} defaults={getDefaultSettings()} />
      <FrameCollection sellerId={me.id} currentEdition={rareEdition} />
    </div>
  );
}
