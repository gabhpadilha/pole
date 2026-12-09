import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { getDefaultSettings } from "@/lib/card-data";
import { getCardOwner, getViewer } from "@/lib/current-seller";
import { loadBox } from "@/lib/economy-server";
import { economyRulesFor, getCurrentMonth } from "@/lib/store";
import { BoxView } from "./_components/box-view";

export const metadata = { title: "Box · Pole" };

export default function BoxPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyBox />
    </Suspense>
  );
}

async function MyBox() {
  const owner = await getCardOwner();
  if (!owner) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="race text-3xl leading-tight">Box</h1>
        <Link href="/eu" className="chamfer flex items-center gap-3 bg-surface-1 p-4">
          <UserRound className="size-6 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          <span className="flex flex-1 flex-col">
            <span className="font-semibold">O Box é dos pilotos</span>
            <span className="text-sm text-muted">Fichas e pacotes são de cada vendedor. No modo demonstração, escolha um piloto no Eu.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    );
  }

  const viewer = await getViewer();
  const box = await loadBox(viewer!);
  return (
    <BoxView
      owner={{ seller: owner.seller, numbers: owner.numbers, defaults: getDefaultSettings() }}
      state={box.state}
      balance={box.balance}
      salesFichas={box.salesFichas}
      missionFichas={box.missionFichas}
      bonusFichas={box.bonusFichas ?? 0}
      teamFichas={box.teamFichas}
      pendingFichas={box.pendingFichas}
      giftPacks={box.gifts}
      salesRule={economyRulesFor(getCurrentMonth()).sales}
    />
  );
}
