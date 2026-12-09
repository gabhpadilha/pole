import { type ReactNode, Suspense } from "react";
import Link from "next/link";
import { ChartColumn, ChevronRight, CircleHelp, Settings2 } from "lucide-react";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { teamNumbers } from "@/lib/team";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { getViewer } from "@/lib/current-seller";
import { getSellers, isDemoMode } from "@/lib/store";
import type { Seller } from "@/lib/types";
import { AccountActions } from "./_components/account";
import { DriverPicker, SwitchDriver } from "./_components/driver-picker";

export const metadata = { title: "Eu · Pole" };

export default function MePage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyAccount />
    </Suspense>
  );
}

/**
 * Eu: só configuração (pedido do dono em 2026-12-09: "a parte do eu vai ficar só para a parte
 * de gerenciamento, questão de trocar foto, trocar senha"). A carta e os números ficam em
 * Estatísticas; o atalho está no topo.
 */
async function MyAccount() {
  const viewer = await getViewer();
  const demo = isDemoMode();
  if (!viewer) return demo ? <DriverPicker sellers={getSellers()} /> : null;
  const seller = viewer.seller;
  // A carta do perfil: a do piloto, ou a do chefe de equipe (com a nota da equipe).
  const card = seller ?? viewer.chief;

  return (
    <div className="flex flex-col gap-8 lg:max-w-xl">
      <header className="flex items-center gap-4">
        <Avatar seller={card} name={viewer.name} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="race truncate text-2xl leading-tight">{viewer.name}</h1>
          <p className="text-sm text-muted">
            {seller ? `Piloto nº ${seller.raceNumber}` : viewer.chief ? "Gerente · chefe de equipe" : "Gerente da loja"}
          </p>
        </div>
      </header>

      {card && (
        <Group title="Sua foto" id="sua-foto">
          <p className="text-sm text-muted">A foto vai na sua carta. Use uma do peito para cima, com o celular em pé.</p>
          <PhotoPicker seller={card} numbers={seller ? getAllMonthsNumbers(card.id) : teamNumbers()} defaults={getDefaultSettings()} />
        </Group>
      )}

      <Group title="Conta" id="conta">
        {demo ? <SwitchDriver /> : <AccountActions username={viewer.username} />}
      </Group>

      <Group title="Atalhos" id="atalhos">
        <nav aria-label="Atalhos" className="flex flex-col gap-2">
          {seller && (
            <RowLink href={`/vendedores/${seller.id}`} icon={<ChartColumn className="size-5 text-muted" strokeWidth={1.5} aria-hidden />}>
              Minhas estatísticas
            </RowLink>
          )}
          <RowLink href="/como-funciona" icon={<CircleHelp className="size-5 text-muted" strokeWidth={1.5} aria-hidden />}>
            Como funciona o Pole
          </RowLink>
          {(demo || viewer.role === "gerente") && (
            <RowLink href="/gestao" mobileOnly icon={<Settings2 className="size-5 text-muted" strokeWidth={1.5} aria-hidden />}>
              Gestão
            </RowLink>
          )}
        </nav>
      </Group>
    </div>
  );
}

/** A foto recortada num quadro com o quadriculado; sem foto, as iniciais. */
function Avatar({ seller, name }: { seller: Seller | null; name: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <div className="chamfer-sm relative size-20 shrink-0 overflow-hidden bg-surface-2">
      <span aria-hidden className="checker absolute inset-x-0 bottom-0 h-2" />
      {seller?.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={seller.photoUrl} alt="" className="size-full object-cover object-top" />
      ) : (
        <span aria-hidden className="race flex size-full items-center justify-center text-2xl text-muted">
          {initials}
        </span>
      )}
    </div>
  );
}

function Group({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="flex flex-col gap-3">
      <h2 id={`${id}-title`} className="race text-lg">
        {title}
      </h2>
      {children}
    </section>
  );
}

type RowLinkProps = { href: string; icon: ReactNode; children: ReactNode; mobileOnly?: boolean };

/** `mobileOnly`: no PC, a Gestão já está no pé da barra lateral. */
function RowLink({ href, icon, children, mobileOnly = false }: RowLinkProps) {
  return (
    <Link href={href} className={`chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-4 font-semibold ${mobileOnly ? "lg:hidden" : ""}`}>
      {icon}
      <span className="flex-1">{children}</span>
      <ChevronRight className="size-5 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}
