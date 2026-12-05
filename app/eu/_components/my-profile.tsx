import Link from "next/link";
import { CarFront, ChartColumn, ChevronRight } from "lucide-react";
import { ConquestModal } from "@/components/profile/conquest-modal";
import { Garage } from "@/components/profile/garage";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { SellerCard } from "@/components/seller-card";
import { CARD_MONTH, getCardHistory, getCardPosition, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { gpName } from "@/lib/format";
import { SwitchDriver } from "./driver-picker";

/**
 * Eu, como o do Cancha: a sua carta, a foto e o carro em uso. Estatísticas e
 * conquistas ficam na Carreira.
 */
export function MyProfile({ seller }: { seller: Seller }) {
  const defaults = getDefaultSettings();
  const history = getCardHistory(seller.id);
  const shortcuts = [
    { href: `/vendedores/${seller.id}`, label: "Minhas estatísticas", icon: ChartColumn },
    { href: `/vendedores/${seller.id}/garagem`, label: "Minhas conquistas", icon: CarFront },
  ];

  return (
    <div className="flex flex-col gap-6">
      <ConquestModal seller={seller} history={history} defaults={defaults} />

      <section className="flex flex-col gap-3">
        <SellerCard
          seller={seller}
          position={getCardPosition(seller.id)}
          gpLabel={gpName(CARD_MONTH)}
          numbers={getSellerNumbers(seller.id)}
          defaults={defaults}
        />
        <Link
          href="/regras"
          className="flex h-11 items-center justify-center text-sm font-semibold text-muted underline underline-offset-4"
        >
          Como sai a nota
        </Link>
      </section>

      <ul className="flex flex-col gap-2">
        {shortcuts.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-3 font-semibold">
              <Icon className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />
              <span className="flex-1">{label}</span>
              <ChevronRight className="size-4 text-muted" strokeWidth={1.5} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <section id="sua-foto" aria-labelledby="photo-title" className="flex scroll-mt-4 flex-col gap-3">
        <h2 id="photo-title" className="race text-lg uppercase">
          Sua foto
        </h2>
        <PhotoPicker sellerId={seller.id} />
      </section>

      <section id="garagem" aria-labelledby="car-title" className="flex scroll-mt-4 flex-col gap-3">
        <h2 id="car-title" className="race text-lg uppercase">
          Carro em uso
        </h2>
        <Garage seller={seller} history={history} defaults={defaults} />
      </section>

      <SwitchDriver />
    </div>
  );
}
