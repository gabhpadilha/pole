import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trophy as TrophyIcon } from "lucide-react";
import { ProfileTabs } from "@/components/stats/profile-tabs";
import { getMe, getSeller, loadStore } from "@/lib/store";
import { getCareer } from "@/lib/trophies";
import { latestTrophy } from "@/lib/trophy-labels";
import { LatestTrophy } from "./_components/latest-trophy";
import { TrophyGallery } from "./_components/trophy-gallery";
import { TrophySummary } from "./_components/trophy-summary";

export const metadata = { title: "Troféus · Pole" };

export default function TrophiesPage({ params }: PageProps<"/vendedores/[id]/trofeus">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <Trophies params={params} />
    </Suspense>
  );
}

/** Sala de troféus de um piloto (tarefa 4), no formato da Coleção do Cancha. Abre pelo Início e pela aba nas Estatísticas. */
async function Trophies({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await loadStore();
  const seller = getSeller(id);
  if (!seller) notFound();
  const { trophies } = getCareer(seller.id);
  const isMine = getMe()?.seller?.id === seller.id;
  const latest = latestTrophy(trophies);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Link href="/gp" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Corrida
      </Link>
      <ProfileTabs sellerId={seller.id} trophyCount={trophies.length} active="trophies" />
      <TrophySummary trophies={trophies} title={isMine ? "Meus troféus" : `Troféus de ${seller.name.split(" ")[0]}`} />
      {latest ? (
        <>
          <LatestTrophy trophy={latest} />
          <TrophyGallery trophies={trophies} />
        </>
      ) : (
        <div className="chamfer flex flex-col items-center gap-3 bg-surface-1 px-6 py-10 text-center">
          <TrophyIcon className="size-10 text-muted" strokeWidth={1.25} aria-hidden />
          <p className="font-semibold">{isMine ? "Seu primeiro troféu vem no fim de um GP." : "Nenhum troféu ainda."}</p>
          <Link href="/como-funciona" className="flex h-11 items-center text-sm font-semibold text-kerb-red">
            Como se ganha um troféu
          </Link>
        </div>
      )}
    </div>
  );
}
