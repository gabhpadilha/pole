"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/gp", label: "Corrida" },
  { href: "/pilotos", label: "Pilotos" },
  { href: "/historico", label: "Histórico" },
];

/** Abas em pílula limpa dentro do GP (padrão F1 moderno). */
export function GpTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="GP"
      className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-surface-1/85 p-1 backdrop-blur-md lg:max-w-md"
    >
      {TABS.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
              isActive ? "bg-ink text-night shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
