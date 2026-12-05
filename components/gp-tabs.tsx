"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/gp", label: "Corrida" },
  { href: "/pilotos", label: "Pilotos" },
  { href: "/historico", label: "Histórico" },
];

/** As abas de dentro do GP: a corrida do mês, as cartas da equipe e os GPs passados. */
export function GpTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="GP" className="grid grid-cols-3 gap-1.5">
      {TABS.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-11 -skew-x-10 items-center justify-center rounded-sm text-sm font-semibold ${
              isActive ? "bg-kerb-red text-on-red" : "border border-line text-muted"
            }`}
          >
            <span className="skew-x-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
