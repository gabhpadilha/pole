import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getDefaultSettings } from "@/lib/card-data";
import { RulesForm } from "./_components/rules-form";

export const metadata = { title: "Regras da nota · Pole" };

export default function RulesPage() {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="race text-2xl">Regras da nota</h1>
        <p className="text-base text-muted">
          É igual nota de escola: bateu a meta, tirou <b className="text-ink">70</b>. Chegou no recorde da loja, tirou{" "}
          <b className="text-ink">100</b>. A nota da carta é a média das estatísticas, cada uma com o seu peso; as de peso 0 aparecem só na coluna da carta.
        </p>
      </header>
      <RulesForm defaults={getDefaultSettings()} />
    </div>
  );
}
