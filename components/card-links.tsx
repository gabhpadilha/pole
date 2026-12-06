import Link from "next/link";
import { ChartColumn, Target, Trophy } from "lucide-react";

/**
 * Os três atalhos embaixo da carta, como no Cancha: estatísticas, conquistas
 * (carros, troféus e cartas) e objetivos. Ficam fora da barra de baixo.
 */
export function CardLinks({ sellerId }: { sellerId: string }) {
  const links = [
    { href: `/vendedores/${sellerId}`, label: "Estatísticas", icon: ChartColumn },
    { href: `/vendedores/${sellerId}/garagem`, label: "Conquistas", icon: Trophy },
    { href: `/objetivos?vendedor=${sellerId}`, label: "Objetivos", icon: Target },
  ];

  return (
    <nav aria-label="Sobre a carta" className="grid grid-cols-3 gap-2">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="chamfer-sm flex h-16 flex-col items-center justify-center gap-1 bg-surface-2 text-sm font-semibold"
        >
          <Icon className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
