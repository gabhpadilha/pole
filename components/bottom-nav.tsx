"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, Flag, House, Settings2, Target, UserRound, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon };

const items: NavItem[] = [
  { href: "/", label: "Início", icon: House },
  { href: "/gp", label: "GP", icon: Flag },
  { href: "/carreira", label: "Carreira", icon: ChartColumn },
  { href: "/objetivos", label: "Objetivos", icon: Target },
  { href: "/eu", label: "Eu", icon: UserRound },
  { href: "/gestao", label: "Gestão", icon: Settings2 },
 ];

function isActive(pathname: string, href: string) {
  const startsWith = (paths: string[]) => paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (href === "/") return pathname === "/";
  if (href === "/gp") return startsWith(["/gp", "/pilotos", "/historico"]);
  if (href === "/gestao") return startsWith(["/gestao", "/nova-venda", "/importar", "/regras", "/equipe"]);
  if (href === "/carreira") return startsWith(["/carreira", "/vendedores"]);
  return startsWith([href]);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-md grid-cols-6">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                  active ? "text-ink" : "text-muted"
                }`}
              >
                <Icon
                  className={`size-5 ${active ? "text-kerb-red" : ""}`}
                  strokeWidth={1.5}
                  strokeLinecap="square"
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
