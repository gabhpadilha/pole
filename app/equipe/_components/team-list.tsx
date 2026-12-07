"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Palette } from "lucide-react";
import { DRIVER_COLORS, getDriverColor, liveryStyle } from "@/components/livery";
import { setDriverLivery, useDriverLivery } from "@/hooks/use-driver-livery";
import type { Seller } from "@/lib/data";

/**
 * Lista da equipe na Gestão: o gestor atribui a cor de cada piloto entre as 20 cores
 * oficiais. A cor acompanha o vendedor na carta, nos carros, na pista e no placar.
 */
export function TeamList({ sellers }: { sellers: Seller[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <ul className="flex flex-col gap-2">
      {sellers.map((seller) => (
        <SellerRow
          key={seller.id}
          seller={seller}
          allSellers={sellers}
          isOpen={openId === seller.id}
          onToggle={() => setOpenId((current) => (current === seller.id ? null : seller.id))}
        />
      ))}
    </ul>
  );
}

function SellerRow({
  seller,
  allSellers,
  isOpen,
  onToggle,
}: {
  seller: Seller;
  allSellers: Seller[];
  isOpen: boolean;
  onToggle: () => void;
}) {
  const livery = useDriverLivery(seller.id, seller.livery);
  const color = getDriverColor(livery);

  return (
    <li className="chamfer-sm overflow-hidden bg-surface-1">
      <div className="flex min-h-15 items-center gap-3 px-3 py-2">
        <span
          style={liveryStyle(livery)}
          className="race flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm"
        >
          <span className="skew-x-10">{seller.raceNumber}</span>
        </span>
        <Link href={`/vendedores/${seller.id}`} className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{seller.name}</span>
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: color.hex }} aria-hidden />
            {color.name}
          </span>
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-xs font-semibold transition-colors ${
            isOpen ? "bg-kerb-red text-on-red" : "bg-surface-2 text-ink"
          }`}
        >
          <Palette className="size-3.5" strokeWidth={1.75} aria-hidden />
          {isOpen ? "Fechar" : "Cor"}
        </button>
      </div>

      {isOpen && (
        <ColorPickerPanel
          seller={seller}
          currentLivery={livery}
          allSellers={allSellers}
          onPick={(nextLivery) => {
            setDriverLivery(seller.id, nextLivery);
            onToggle();
          }}
        />
      )}
    </li>
  );
}

function ColorPickerPanel({
  seller,
  currentLivery,
  allSellers,
  onPick,
}: {
  seller: Seller;
  currentLivery: number;
  allSellers: Seller[];
  onPick: (livery: number) => void;
}) {
  // Mapa de cores em uso pelos outros pilotos (para evitar duplicidade).
  const takenBy = new Map<number, string>();
  for (const other of allSellers) {
    if (other.id === seller.id) continue;
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(`pole:cor:${other.id}`) : null;
    const effective = saved ? Number(saved) : other.livery;
    if (!takenBy.has(effective)) takenBy.set(effective, other.name.split(" ")[0] ?? other.name);
  }

  return (
    <div className="border-t border-line/60 bg-night/70 p-3">
      <p className="mb-2.5 text-xs font-medium text-muted">
        Escolha entre as 20 cores de piloto. Cores com marcação já estão com outro vendedor.
      </p>
      <div className="grid grid-cols-5 gap-2">
        {DRIVER_COLORS.map((item) => {
          const selected = item.id === currentLivery;
          const owner = takenBy.get(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item.id)}
              title={owner ? `${item.name} (em uso por ${owner})` : item.name}
              aria-label={owner ? `${item.name}, em uso por ${owner}` : item.name}
              aria-pressed={selected}
              className={`relative flex flex-col items-center gap-1 rounded-md p-1.5 transition-colors ${
                selected ? "bg-surface-2 ring-2 ring-ink" : "bg-surface-1/70"
              }`}
            >
              <span
                style={{ backgroundColor: item.hex, color: item.darkText ? "#0c0d10" : "#ffffff" }}
                className="flex size-8 items-center justify-center rounded-full text-[11px] font-bold"
              >
                {selected ? <Check className="size-4" strokeWidth={2.5} aria-hidden /> : owner ? owner.slice(0, 2).toUpperCase() : null}
              </span>
              <span className="w-full truncate text-center text-[10px] text-muted">{item.name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
