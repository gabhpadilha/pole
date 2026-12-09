import Link from "next/link";

/** Cabeçalho: a marca Pole à esquerda e o nome da loja no canto. */
export function AppHeader({ storeName }: { storeName: string }) {
  return (
    <header className="flex items-center justify-between px-4 pt-4 pb-3 lg:hidden">
      <Link href="/" className="race text-2xl leading-none text-ink">
        Pole<span className="text-kerb-red">.</span>
      </Link>
      {storeName && (
        <span className="rounded-full border border-line bg-surface-1 px-3 py-1 text-xs font-medium text-muted">
          {storeName}
        </span>
      )}
    </header>
  );
}
