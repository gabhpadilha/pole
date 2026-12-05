import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSeller, sellers } from "@/lib/data";
import { ME_COOKIE } from "@/lib/me";
import { DriverPicker } from "../eu/_components/driver-picker";

export const metadata = { title: "Carreira · Pole" };

/** Carreira leva às suas estatísticas; quem ainda não disse quem é escolhe o nome antes. */
export default function CareerPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyCareer />
    </Suspense>
  );
}

async function MyCareer() {
  const store = await cookies();
  const seller = getSeller(store.get(ME_COOKIE)?.value ?? "");
  if (seller) redirect(`/vendedores/${seller.id}`);
  return <DriverPicker sellers={sellers} />;
}
