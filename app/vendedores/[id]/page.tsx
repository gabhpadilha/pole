import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CARD_MONTH, getCardHistory, getDefaultSettings, getDeliveredCount, getSellerNumbers } from "@/lib/card-data";
import { getResults, getSeller, sellers } from "@/lib/data";
import { closedMonths, getCareer, getSellerIds } from "@/lib/trophies";
import { HistoryTable } from "./_components/history-table";
import { ProfileHeader } from "./_components/profile-header";
import { SalesPanel } from "./_components/sales-panel";
import { ScoreChart } from "./_components/score-chart";
import { SectionSwitch } from "./_components/section-switch";
import { StatsSummary } from "./_components/stats-summary";

export function generateStaticParams() {
  return getSellerIds().map((id) => ({ id }));
}

export default function SellerStatsPage({ params }: PageProps<"/vendedores/[id]">) {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <SellerStats params={params} />
    </Suspense>
  );
}

/** Aba Estatísticas do vendedor, como a do atleta no Cancha: Resumo | Vendas | Histórico. */
async function SellerStats({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = getSeller(id);
  if (!seller) notFound();
  const defaults = getDefaultSettings();
  const history = getCardHistory(seller.id);
  const career = getCareer(seller.id);
  const financeReturn = closedMonths.reduce((sum, month) => sum + (getResults(month).get(seller.id)?.financeReturn ?? 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <ProfileHeader seller={seller} active="stats" carCount={getDeliveredCount(seller.id)} />
      <SectionSwitch
        sections={[
          {
            key: "summary",
            label: "Resumo",
            content: (
              <StatsSummary
                name={seller.name}
                history={history}
                storeNumbers={sellers.map((item) => getSellerNumbers(item.id, CARD_MONTH))}
                defaults={defaults}
              />
            ),
          },
          { key: "sales", label: "Vendas", content: <SalesPanel career={career} history={history} financeReturn={financeReturn} /> },
          {
            key: "history",
            label: "Histórico",
            content: (
              <>
                <ScoreChart history={history} defaults={defaults} />
                <HistoryTable career={career} />
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
