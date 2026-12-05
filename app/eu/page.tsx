import { Suspense } from "react";
import { cookies } from "next/headers";
import { getSeller, sellers } from "@/lib/data";
import { ME_COOKIE } from "@/lib/me";
import { DriverPicker } from "./_components/driver-picker";
import { MyProfile } from "./_components/my-profile";

export const metadata = { title: "Eu · Pole" };

export default function MePage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyDriver />
    </Suspense>
  );
}

async function MyDriver() {
  const store = await cookies();
  const seller = getSeller(store.get(ME_COOKIE)?.value ?? "");
  if (!seller) return <DriverPicker sellers={sellers} />;
  return <MyProfile seller={seller} />;
}
