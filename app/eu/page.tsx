import { type ReactNode, Suspense } from "react";
import Link from "next/link";
import { ChevronRight, CircleHelp, Settings2 } from "lucide-react";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { ProfileView } from "@/components/profile/profile-view";
import { getViewer } from "@/lib/current-seller";
import { getSellers, isDemoMode } from "@/lib/store";
import { AccountActions } from "./_components/account";
import { DriverPicker, SwitchDriver } from "./_components/driver-picker";

export const metadata = { title: "Eu · Pole" };

export default function MePage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyDriver />
    </Suspense>
  );
}

/** Eu: o seu perfil (o mesmo que os colegas veem), a foto da carta e a conta. O gerente que não corre vê só a conta. */
async function MyDriver() {
  const viewer = await getViewer();
  const demo = isDemoMode();
  if (!viewer) return demo ? <DriverPicker sellers={getSellers()} /> : null;

  const footer = (
    <nav aria-label="Mais" className="flex flex-col gap-2">
      <FooterLink href="/como-funciona" icon={<CircleHelp className="size-5 text-muted" strokeWidth={1.5} aria-hidden />}>
        Como funciona o Pole
      </FooterLink>
      {(demo || viewer.role === "gerente") && (
        <FooterLink href="/gestao" mobileOnly icon={<Settings2 className="size-5 text-muted" strokeWidth={1.5} aria-hidden />}>
          Gestão
        </FooterLink>
      )}
      {demo ? <SwitchDriver /> : <AccountActions username={viewer.username} />}
    </nav>
  );

  if (!viewer.seller) {
    return (
      <div className="flex flex-col gap-4 lg:max-w-xl">
        <header className="flex flex-col gap-1">
          <p className="text-sm font-medium text-muted">Gerente da loja</p>
          <h1 className="race text-3xl leading-tight">{viewer.name}</h1>
        </header>
        {footer}
      </div>
    );
  }

  return <ProfileView seller={viewer.seller} cardActions={<PhotoPicker seller={viewer.seller} />} footer={footer} />;
}

type FooterLinkProps = { href: string; icon: ReactNode; children: ReactNode; mobileOnly?: boolean };

/** `mobileOnly`: no PC, a Gestão já está no pé da barra lateral. */
function FooterLink({ href, icon, children, mobileOnly = false }: FooterLinkProps) {
  return (
    <Link href={href} className={`chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-4 font-semibold ${mobileOnly ? "lg:hidden" : ""}`}>
      {icon}
      <span className="flex-1">{children}</span>
      <ChevronRight className="size-5 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}
