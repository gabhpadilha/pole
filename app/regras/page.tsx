import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getDefaultSettings } from "@/lib/card-data";
import { requireManager } from "@/lib/current-seller";
import { baseSettings } from "@/lib/default-settings";
import { economyRulesFor, getCurrentMonth, getSellers, savedRulesFor } from "@/lib/store";
import { DEFAULT_ECONOMY_RULES } from "@/lib/economy";
import { loadMissionSettings } from "@/lib/economy-server";
import { EconomyForm } from "./_components/economy-form";
import { MissionsForm } from "./_components/missions-form";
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
          <b className="text-ink">100</b>. A <b className="text-ink">nota do mês</b> é a média das estatísticas, cada uma com o seu peso, e decide a corrida do GP. A{" "}
          <b className="text-ink">nota geral</b>, a da carta, é a média das notas do mês de todos os GPs. A regra nova vale para o GP de agora e os próximos; GP que já terminou fica como estava.
        </p>
      </header>
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <Rules />
      </Suspense>
    </div>
  );
}

async function Rules() {
  await requireManager();
  const missions = await loadMissionSettings();
  return (
    <>
      <RulesForm
        defaults={getDefaultSettings()}
        base={baseSettings()}
        isCustom={savedRulesFor(getCurrentMonth()) !== undefined}
      />
      <EconomyForm
        initial={economyRulesFor(getCurrentMonth())}
        base={DEFAULT_ECONOMY_RULES}
        isCustom={JSON.stringify(economyRulesFor(getCurrentMonth())) !== JSON.stringify(DEFAULT_ECONOMY_RULES)}
        sellers={getSellers().length}
      />
      <MissionsForm initial={missions} />
    </>
  );
}
