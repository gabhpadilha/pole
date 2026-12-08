import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Seller } from "@/lib/data";

/** Lista da equipe na Gestão: número de corrida e nome de cada piloto. */
export function TeamList({ sellers }: { sellers: Seller[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {sellers.map((seller) => (
        <li key={seller.id} className="chamfer-sm overflow-hidden bg-surface-1">
          <Link href={`/vendedores/${seller.id}`} className="flex min-h-15 items-center gap-3 px-3 py-2">
            <span className="race flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm bg-ink text-on-bright">
              <span className="skew-x-10">{seller.raceNumber}</span>
            </span>
            <span className="min-w-0 flex-1 truncate font-semibold">{seller.name}</span>
            <ChevronRight className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
