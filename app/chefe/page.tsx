import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront, ChevronLeft, Package } from "lucide-react";
import { FramedCard } from "@/components/profile/framed-card";
import { SellerCard } from "@/components/seller-card";
import { TierBadge } from "@/components/tier-badge";
import { getDefaultSettings } from "@/lib/card-data";
import { getCardOwner, getViewer } from "@/lib/current-seller";
import { loadBox } from "@/lib/economy-server";
import { eventCarForFrame, SEASON_CARS } from "@/lib/event-cars";
import { tierForScore } from "@/lib/garage";
import { averageScore, displayScore } from "@/lib/score";
import { getSellers } from "@/lib/store";

export const metadata = { title: "Minha carta · Pole" };

export default function ChiefCardPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <ChiefCard />
    </Suspense>
  );
}

/** A vitrine do chefe de equipe: a carta com o carro que está na pista, como o perfil dos pilotos. */
async function ChiefCard() {
  const owner = await getCardOwner();
  if (!owner?.isChief) redirect("/");
  const { seller, numbers } = owner;
  const defaults = getDefaultSettings();
  const score = displayScore(averageScore(numbers, defaults).overall);
  const box = await loadBox((await getViewer())!);
  const car = eventCarForFrame(seller.equipped);

  return (
    <div className="flex flex-col gap-3">
      <Link href="/" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Início
      </Link>
      <section aria-labelledby="chief-title" className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
        <div className="w-full max-w-[18rem]">
          <FramedCard seller={seller} numbers={numbers} defaults={defaults}>
            <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 id="chief-title" className="race text-3xl leading-tight">
            {seller.name}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted">
            Chefe de equipe
            <TierBadge tier={tierForScore(score)} size="sm" />
          </p>
          <p className="text-sm text-muted">Na pista: {car?.name ?? "Hatch de largada"}</p>
        </div>
        <dl className="grid w-full grid-cols-4 gap-2">
          <Tile label="Nota" value={score} />
          <Tile label="Pilotos" value={getSellers().length} />
          <Tile label="Fichas" value={box.balance} />
          <Tile label="Carros" value={`${seller.collectionCount}/${SEASON_CARS}`} />
        </dl>
        <p className="text-center text-sm text-muted">A nota da sua carta é a média da equipe.</p>
        <div className="grid w-full grid-cols-2 gap-2">
          <Link href="/garagem" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <CarFront className="size-4" strokeWidth={1.75} aria-hidden />
            Trocar de carro
          </Link>
          <Link href="/box" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <Package className="size-4" strokeWidth={1.75} aria-hidden />
            Abrir pacotes
          </Link>
        </div>
      </section>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-lg bg-surface-1 px-1 py-2">
      <dt className="truncate text-xs text-muted">{label}</dt>
      <dd className="race text-xl leading-tight tabular-nums">{value}</dd>
    </div>
  );
}
