import Link from "next/link";
import { ChartColumn, Trophy } from "lucide-react";

type ProfileTabsProps = {
  sellerId: string;
  /** Carros conquistados (o contador da aba, como a "Coleção N" do Cancha). */
  carCount: number;
  active: "stats" | "garage";
};

/** Alterna entre Estatísticas e Conquistas (carros, troféus e cartas) do vendedor. */
export function ProfileTabs({ sellerId, carCount, active }: ProfileTabsProps) {
  const tabs = [
    { key: "stats", href: `/vendedores/${sellerId}`, label: "Estatísticas", icon: ChartColumn, count: null },
    { key: "garage", href: `/vendedores/${sellerId}/garagem`, label: "Conquistas", icon: Trophy, count: carCount },
  ] as const;

  return (
    <nav aria-label="Seções do vendedor" className="chamfer-sm grid grid-cols-2 gap-1 bg-surface-1 p-1">
      {tabs.map(({ key, href, label, icon: Icon, count }) => {
        const isActive = key === active;
        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-11 items-center justify-center gap-2 rounded-sm text-sm font-semibold ${
              isActive ? "bg-surface-2 text-ink" : "text-muted"
            }`}
          >
            <Icon className={`size-4 ${isActive ? "text-kerb-red" : ""}`} strokeWidth={1.5} aria-hidden />
            {label}
            {count !== null && <span className="rounded-sm bg-night px-1.5 text-xs tabular-nums">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
