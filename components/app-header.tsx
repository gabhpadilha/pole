import Link from "next/link";
import { DEALERSHIP_NAME } from "@/lib/data";

/** Cabeçalho: a marca Pole à esquerda e o logo da empresa no canto. */
export function AppHeader() {
  return (
    <header className="flex items-center justify-between px-4 pt-4 pb-3 lg:hidden">
      <Link href="/" className="race text-2xl leading-none text-ink">
        Pole<span className="text-kerb-red">.</span>
      </Link>
      <span className="rounded-full border border-line bg-surface-1 px-3 py-1 text-xs font-medium text-muted">
        {DEALERSHIP_NAME}
      </span>
    </header>
  );
}
