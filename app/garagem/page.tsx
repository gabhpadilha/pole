import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { getCardHistory, getDefaultSettings } from "@/lib/card-data";
import { getMe } from "@/lib/current-seller";
import { CURRENT_MONTH } from "@/lib/data";
import { COMMON_FRAMES, editionFor, editionFrames } from "@/lib/skins";
import { FrameCollection } from "./_components/frame-collection";
import { GarageBoard } from "./_components/garage-board";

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
  return (
    <GarageBoard
      seller={me}
      history={getCardHistory(me.id)}
      defaults={getDefaultSettings()}
      frames={<FrameCollection sellerId={me.id} commons={COMMON_FRAMES} currentEdition={editionFrames(edition, year)} />}
    />
  );
}
