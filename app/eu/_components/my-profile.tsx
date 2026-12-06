import { CardLinks } from "@/components/card-links";
import { ConquestModal } from "@/components/profile/conquest-modal";
import { Garage } from "@/components/profile/garage";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { SellerCard } from "@/components/seller-card";
import { getAllMonthsNumbers, getCardHistory, getDefaultSettings } from "@/lib/card-data";
import type { Seller } from "@/lib/data";
import { SwitchDriver } from "./driver-picker";

/**
 * Eu, como o do Cancha: a sua carta com os atalhos, a foto e o carro em uso.
 */
export function MyProfile({ seller }: { seller: Seller }) {
  const defaults = getDefaultSettings();
  const history = getCardHistory(seller.id);

  return (
    <div className="flex flex-col gap-6">
      <ConquestModal seller={seller} history={history} defaults={defaults} />

      <section className="flex flex-col gap-3">
        <SellerCard seller={seller} numbers={getAllMonthsNumbers(seller.id)} defaults={defaults} />
        <CardLinks sellerId={seller.id} />
      </section>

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
