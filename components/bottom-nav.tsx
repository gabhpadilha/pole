"use client";

import Link from "next/link";
import { PoleWordmark } from "@/components/brand/pole-logo";
import { usePathname } from "next/navigation";
import { CarFront, Flag, House, Package, Settings2, UserRound, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon; matches: string[] };

/** As 5 abas do vendedor. A Gestão fica fora: no celular, abre pelo Eu; no PC, no pé da barra lateral. */
const items: NavItem[] = [
  { href: "/", label: "Início", icon: House, matches: [] },
  { href: "/gp", label: "Corrida", icon: Flag, matches: ["/gp", "/historico", "/vendedores"] },
  { href: "/box", label: "Box", icon: Package, matches: ["/box"] },
  { href: "/garagem", label: "Garagem", icon: CarFront, matches: ["/garagem"] },
  {
    href: "/eu",
    label: "Eu",
    icon: UserRound,
    matches: ["/eu", "/como-funciona", "/gestao", "/nova-venda", "/importar", "/regras", "/equipe"],
  },
];

const MANAGEMENT_PATHS = ["/gestao", "/nova-venda", "/importar", "/regras", "/equipe"];

function startsWithAny(pathname: string, paths: string[]) {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return startsWithAny(pathname, item.matches);
}

/** Barra de baixo do celular: 5 abas, sempre com o nome escrito. */
export function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/entrar") return null;

  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-surface-1/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {active && <span aria-hidden className="absolute inset-x-6 top-0 h-0.5 rounded-b bg-kerb-red" />}
                <Icon className={`size-5 ${active ? "text-kerb-red" : ""}`} strokeWidth={1.75} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Barra lateral do PC: as mesmas 5 abas e, separada no pé, a Gestão. */
export function SideNav({ storeName, showManagement }: { storeName: string; showManagement: boolean }) {
  const pathname = usePathname();
  const isManagement = startsWithAny(pathname, MANAGEMENT_PATHS);
  if (pathname === "/entrar") return null;

  return (
    <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-line/70 lg:bg-surface-1/75 lg:p-5">
      <div className="flex flex-col gap-2 pb-6">
        <Link href="/" aria-label="Pole, Início" className="flex h-11 items-center text-ink">
          <PoleWordmark className="h-6 w-auto" />
        </Link>
        <span className="w-fit rounded-full border border-line bg-night/70 px-3 py-1 text-xs font-medium text-muted">
          {storeName}
        </span>
      </div>

      <nav aria-label="Menu principal" className="flex flex-1 flex-col justify-between">
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            // No PC a Gestão tem o seu item: o Eu não acende junto.
            const active = isActive(pathname, item) && !(item.href === "/eu" && isManagement);
            return (
              <li key={item.href}>
                <SideLink href={item.href} label={item.label} icon={item.icon} active={active} />
              </li>
            );
          })}
        </ul>
        {showManagement && <SideLink href="/gestao" label="Gestão" icon={Settings2} active={isManagement} />}
      </nav>
    </aside>
  );
}

function SideLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: LucideIcon; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`chamfer-sm flex h-11 items-center gap-3 px-3.5 text-sm font-semibold transition-colors ${
        active
          ? "bg-surface-2 text-ink shadow-[inset_3px_0_0_var(--color-kerb-red)]"
          : "text-muted hover:bg-surface-2/60 hover:text-ink"
      }`}
    >
      <Icon className={`size-5 shrink-0 ${active ? "text-kerb-red" : ""}`} strokeWidth={1.5} aria-hidden />
      {label}
    </Link>
  );
}
