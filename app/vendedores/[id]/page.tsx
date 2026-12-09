import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ProfileView } from "@/components/profile/profile-view";
import { getSeller, loadStore } from "@/lib/store";

export default function SellerPage({ params }: PageProps<"/vendedores/[id]">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <SellerProfile params={params} />
    </Suspense>
  );
}

/** O perfil de um colega: abre ao tocar no nome dele na corrida. */
async function SellerProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await loadStore();
  const seller = getSeller(id);
  if (!seller) notFound();

  return (
    <div className="flex flex-col gap-3">
      <Link href="/gp" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Corrida
      </Link>
      <ProfileView seller={seller} />
    </div>
  );
}
