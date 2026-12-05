import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SellerProfile } from "@/components/profile/seller-profile";
import { getSeller } from "@/lib/data";
import { getSellerIds } from "@/lib/trophies";

export function generateStaticParams() {
  return getSellerIds().map((id) => ({ id }));
}

export default function SellerPage({ params }: PageProps<"/vendedores/[id]">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <SellerById params={params} />
    </Suspense>
  );
}

async function SellerById({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = getSeller(id);
  if (!seller) notFound();
  return <SellerProfile seller={seller} back={{ href: "/pilotos", label: "Voltar aos pilotos" }} />;
}
