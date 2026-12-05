"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, History, SlidersHorizontal, Upload, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon };

const items: NavItem[] = [
  { href: "/", label: "GP do mês", icon: Flag },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/importar", label: "Importar", icon: Upload },
  { href: "/regras", label: "Regras", icon: SlidersHorizontal },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/vendedores");
  return pathname.startsWith(href);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-md grid-cols-4">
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
