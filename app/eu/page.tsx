import { Suspense } from "react";
import { cookies } from "next/headers";
import { SellerProfile } from "@/components/profile/seller-profile";
import { getSeller, sellers } from "@/lib/data";
import { ME_COOKIE } from "@/lib/me";
import { DriverPicker, SwitchDriver } from "./_components/driver-picker";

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
  return <SellerProfile seller={seller} footer={<SwitchDriver />} />;
}
