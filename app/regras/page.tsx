import { getDefaultSettings } from "@/lib/card-data";
import { RulesForm } from "./_components/rules-form";

export const metadata = { title: "Regras da nota · Pole" };

export default function RulesPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-2">
        <h1 className="race text-2xl">Regras da nota</h1>
        <p className="text-base text-muted">
          É igual nota de escola: bateu a meta, tirou <b className="text-ink">70</b>. Chegou no recorde da loja, tirou{" "}
          <b className="text-ink">100</b>. A nota da carta junta carros e acessórios; as outras aparecem na coluna da carta.
        </p>
      </header>
      <RulesForm defaults={getDefaultSettings()} />
    </div>
  );
}
