import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { getMe, getViewer } from "@/lib/current-seller";
import { loadCollection } from "@/lib/economy-server";
import { CarCollection } from "./_components/car-collection";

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
            <span className="font-semibold">A garagem é dos pilotos</span>
            <span className="text-sm text-muted">Cada vendedor tem a sua. No modo demonstração, escolha um piloto no Eu.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    );
  }
  const state = await loadCollection((await getViewer())!);
  return <CarCollection seller={me} state={state} numbers={getAllMonthsNumbers(me.id)} defaults={getDefaultSettings()} />;
}
