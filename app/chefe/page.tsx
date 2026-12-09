import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront, ChevronLeft, Package } from "lucide-react";
import { FramedCard } from "@/components/profile/framed-card";
import { SellerCard } from "@/components/seller-card";
import { TierBadge } from "@/components/tier-badge";
import { getDefaultSettings } from "@/lib/card-data";
import { getCardOwner, getViewer } from "@/lib/current-seller";
import { loadBox } from "@/lib/economy-server";
import { eventCarForFrame, SEASON_CARS } from "@/lib/event-cars";
import { tierForScore } from "@/lib/garage";
import { averageScore, displayScore } from "@/lib/score";
import { formatMoney, formatScore, gpName, monthName, pluralize } from "@/lib/format";
import { getCurrentMonth, getSellers } from "@/lib/store";
import { type TeamPoint, managerEarnedFichas, teamSeries, teamTotals } from "@/lib/team";
import { Figure, Money, ScoreChart, SectionTitle } from "@/components/stats/stat-parts";

export const metadata = { title: "Estatísticas da equipe · Pole" };

export default function ChiefCardPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <ChiefCard />
    </Suspense>
  );
}

/**
 * As estatísticas do chefe de equipe (2026-12-10): a carta com o carro que está na pista e, ao lado,
 * como a equipe vai: o GP de agora, a nota da equipe GP a GP, cada GP e os totais da loja.
 */
async function ChiefCard() {
  const owner = await getCardOwner();
  if (!owner?.isChief) redirect("/");
  const { seller, numbers } = owner;
  const defaults = getDefaultSettings();
  const score = displayScore(averageScore(numbers, defaults).overall);
  const box = await loadBox((await getViewer())!);
  const car = eventCarForFrame(seller.equipped);
  const series = teamSeries();
  const current = series.find((point) => point.isCurrent && point.month === getCurrentMonth());
  const totals = teamTotals();

  return (
    <div className="flex flex-col gap-3">
      <Link href="/" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Início
      </Link>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section aria-labelledby="chief-title" className="mx-auto flex w-full max-w-md flex-col items-center gap-4 lg:sticky lg:top-8 lg:col-span-5">
        <div className="w-full max-w-[18rem]">
          <FramedCard seller={seller} numbers={numbers} defaults={defaults}>
            <SellerCard seller={seller} numbers={numbers} defaults={defaults} />
          </FramedCard>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 id="chief-title" className="race text-3xl leading-tight">
            {seller.name}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted">
            Chefe de equipe
            <TierBadge tier={tierForScore(score)} size="sm" />
          </p>
          <p className="text-sm text-muted">Na pista: {car?.name ?? "Hatch de largada"}</p>
        </div>
        <dl className="grid w-full grid-cols-4 gap-2">
          <Tile label="Nota" value={score} />
          <Tile label="Pilotos" value={getSellers().length} />
          <Tile label="Fichas" value={box.balance} />
          <Tile label="Carros" value={`${seller.collectionCount}/${SEASON_CARS}`} />
        </dl>
        <p className="text-center text-sm text-muted">A nota da sua carta é a média da equipe.</p>
        <div className="grid w-full grid-cols-2 gap-2">
          <Link href="/garagem" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <CarFront className="size-4" strokeWidth={1.75} aria-hidden />
            Trocar de carro
          </Link>
          <Link href="/box" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <Package className="size-4" strokeWidth={1.75} aria-hidden />
            Abrir pacotes
          </Link>
        </div>
      </section>

      <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
        {current && <CurrentTeamGp point={current} />}

        <ScoreChart title="Nota da equipe, GP a GP" points={series} />

        <TeamHistory points={series} />

        <section aria-labelledby="team-career-title" className="flex flex-col gap-3">
          <SectionTitle id="team-career-title" title="A loja no Pole" detail={pluralize(totals.months, "GP", "GPs")} />
          <dl className="grid grid-cols-2 gap-2">
            <Figure label="Carros vendidos" value={String(totals.cars)} detail={`${formatScore(totals.averageCars)} por mês`} />
            <Figure label="Em acessórios" value={<Money value={totals.accessories} />} detail={`${formatMoney(totals.ticket)} por carro`} />
            <Figure label="Financiados na loja" value={`${Math.round(totals.financePercent)}%`} detail="dos carros vendidos" />
            <Figure label="Com acessório" value={`${Math.round(totals.penetrationPercent)}%`} detail="dos carros vendidos" />
            <Figure label="Fichas ganhas" value={String(managerEarnedFichas())} detail="com a equipe" />
            {totals.financeReturn > 0 && (
              <Figure label="Retorno do F&I" value={<Money value={totals.financeReturn} />} detail="nos financiamentos" />
            )}
          </dl>
        </section>
      </div>
      </div>
    </div>
  );
}

/** O GP de agora da equipe: carros contra a meta da loja, quem já bateu a meta e as fichas do chefe. */
function CurrentTeamGp({ point }: { point: TeamPoint }) {
  const fill = point.goal ? Math.min(100, (point.cars / point.goal) * 100) : 0;
  return (
    <section aria-labelledby="team-current-title" className="flex flex-col gap-3">
      <SectionTitle id="team-current-title" title={gpName(point.month)} detail="em andamento" />
      <div className="chamfer relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <div className="flex items-end justify-between gap-3 pt-1">
          <div className="flex flex-col">
            <span className="text-sm text-muted">Carros da equipe</span>
            <span className="race text-5xl leading-none tabular-nums">
              {point.cars}
              <span className="text-2xl text-muted">/{point.goal}</span>
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-sm text-muted">Nota da equipe</span>
            <span className="race text-5xl leading-none tabular-nums">{formatScore(point.score)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="h-2.5 rounded-full bg-night">
            <div className={`h-full rounded-full ${point.teamGoalHit ? "bg-gain" : "bg-kerb-red"}`} style={{ width: `${fill}%` }} />
          </div>
          <p className={`text-xs ${point.teamGoalHit ? "font-semibold text-gain" : "text-muted"}`}>
            {point.teamGoalHit
              ? "Meta da loja batida"
              : `Faltam ${pluralize(point.goal - point.cars, "carro", "carros")} para a meta da loja`}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-night/60 px-3 py-2">
            <dt className="text-xs text-muted">Na meta</dt>
            <dd className="race text-2xl tabular-nums">
              {point.onGoal}
              <span className="text-base text-muted"> de {point.sellers}</span>
            </dd>
          </div>
          <div className="rounded-lg bg-night/60 px-3 py-2">
            <dt className="text-xs text-muted">Suas fichas no GP</dt>
            <dd className="race text-2xl tabular-nums">
              {point.carFichas}
              {point.bonusFichas > 0 && <span className="text-base text-gain"> +{point.bonusFichas}</span>}
            </dd>
          </div>
        </dl>
        {point.bonusFichas > 0 && (
          <p className="text-xs text-muted">O bônus em verde entra quando o GP for encerrado.</p>
        )}
        {point.recordBroken && <p className="text-sm font-semibold text-gain">Recorde da loja quebrado neste GP</p>}
      </div>
    </section>
  );
}

/** Cada GP da equipe, do mais novo ao mais antigo. */
function TeamHistory({ points }: { points: TeamPoint[] }) {
  if (points.length === 0) return null;
  return (
    <section aria-labelledby="team-history-title" className="flex flex-col gap-3">
      <SectionTitle id="team-history-title" title="GP a GP" />
      <div className="chamfer overflow-hidden bg-surface-1">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              <th scope="col" className="px-3 py-2 text-left font-medium">GP</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">Nota</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">Carros</th>
              <th scope="col" className="px-2 py-2 text-right font-medium">Na meta</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Fichas</th>
            </tr>
          </thead>
          <tbody>
            {points.toReversed().map((point) => (
              <tr key={point.month} className="border-b border-line/60 last:border-0">
                <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                  {monthName(point.month).slice(0, 3)}
                  {point.isCurrent && <span className="ml-1 text-xs font-normal text-kerb-red">agora</span>}
                </th>
                <td className="px-2 py-2.5 text-right">{formatScore(point.score)}</td>
                <td className={`px-2 py-2.5 text-right ${point.teamGoalHit ? "text-gain" : ""}`}>
                  {point.cars}/{point.goal}
                </td>
                <td className="px-2 py-2.5 text-right">
                  {point.onGoal}/{point.sellers}
                </td>
                <td className="px-3 py-2.5 text-right">{point.fichas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">Carros em verde: meta da loja batida. No GP de agora, as fichas são só as dos carros.</p>
    </section>
  );
}

function Tile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-lg bg-surface-1 px-1 py-2">
      <dt className="truncate text-xs text-muted">{label}</dt>
      <dd className="race text-xl leading-tight tabular-nums">{value}</dd>
    </div>
  );
}
