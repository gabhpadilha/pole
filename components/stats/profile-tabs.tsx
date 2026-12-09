import Link from "next/link";
import { ChartColumn, Trophy } from "lucide-react";

const TAB = "flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors";

/** Alterna entre as Estatísticas e a Sala de troféus do piloto (como no Cancha, 2026-12-10). */
export function ProfileTabs({ sellerId, trophyCount, active }: { sellerId: string; trophyCount: number; active: "stats" | "trophies" }) {
  const tabs = [
    { key: "stats", href: `/vendedores/${sellerId}`, label: "Estatísticas", icon: ChartColumn, count: null },
    { key: "trophies", href: `/vendedores/${sellerId}/trofeus`, label: "Troféus", icon: Trophy, count: trophyCount },
  ] as const;

  return (
    <nav aria-label="Seções do piloto" className="grid grid-cols-2 gap-1 rounded-xl bg-surface-1 p-1">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`${TAB} ${isActive ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"}`}
          >
            <Icon className={`size-4 ${isActive ? "text-kerb-red" : ""}`} strokeWidth={1.75} aria-hidden />
            {tab.label}
            {tab.count !== null && <span className="rounded-md bg-night px-1.5 text-xs tabular-nums">{tab.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
