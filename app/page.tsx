import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Settings2, UserRound } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { getAllMonthsNumbers, getDefaultSettings } from "@/lib/card-data";
import { getViewer } from "@/lib/current-seller";
import { loadBox, loadMissions } from "@/lib/economy-server";
import { getCurrentMonth, getSellers, getToday, isDemoMode } from "@/lib/store";
import { teamGp, teamNumbers } from "@/lib/team";
import type { Seller } from "@/lib/types";
import { formatScore, gpName, pluralize } from "@/lib/format";
import { type StandingRow, getStandings } from "@/lib/standings";
import { getCareer } from "@/lib/trophies";
import { MissionList } from "./_components/mission-list";
import { MyCardSummary } from "./_components/my-card-summary";
import { NewsSlider } from "./_components/news-slider";
import { TeamCardSummary } from "./_components/team-card-summary";
import { TeamRace } from "./_components/team-race";

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return { day: today.getDate(), lastDay, left: lastDay - today.getDate() };
}

export default function HomePage() {
  return (
    // Lê o cookie de quem é você: o conteúdo faz streaming.
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

/**
 * Início, no formato do Cancha Club (2026-12-10): o status da corrida, a sua carta com
 * os atalhos e as missões, o slider de novidades e quem está na frente.
 */
async function HomeContent() {
  const viewer = await getViewer();
  const me = viewer?.seller ?? undefined;
  const race = getStandings(getCurrentMonth(), "score");
  const missions = me && viewer ? await loadMissions(viewer) : [];
  const career = me ? getCareer(me.id) : undefined;
  // Chefe de equipe: o gerente que não corre. A carta dele aparece sempre; loja sem vendedores
  // ainda mostra o atalho para cadastrar no lugar da corrida da equipe.
  const chief = !me && viewer?.chief ? viewer.chief : undefined;
  const chiefFichas = chief && viewer ? (await loadBox(viewer)).balance : 0;

  return (
    <div className="flex flex-col gap-6 pt-1">
      <h1 className="race text-xl lg:text-3xl">{viewer ? `Fala, ${viewer.name.split(" ")[0]}` : "Bem-vindo ao Pole"}</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          {me ? (
            <MyRace me={me} race={race} />
          ) : chief && race.length > 0 ? (
            <TeamRace gp={teamGp()} daysLeft={daysLeft(getToday()).left} />
          ) : viewer?.role === "gerente" ? (
            <ManagerShortcut empty={race.length === 0} />
          ) : isDemoMode() ? (
            <ChooseDriver />
          ) : null}
          {me && career && (
            <MyCardSummary
              seller={me}
              numbers={getAllMonthsNumbers(me.id)}
              defaults={getDefaultSettings()}
              wins={career.wins}
              podiums={career.podiums}
              trophies={career.trophies.length}
              footer={missions.length > 0 && <MissionList missions={missions} />}
            />
          )}
          {chief && (
            <TeamCardSummary
              manager={chief}
              numbers={teamNumbers()}
              defaults={getDefaultSettings()}
              sellers={getSellers().length}
              fichas={chiefFichas}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          <NewsSlider />
          <TopOfRace race={race} meId={me?.id} />
        </div>
      </div>
    </div>
  );
}

/** O destaque da Início: a sua posição no GP em andamento. */
function MyRace({ me, race }: { me: Seller; race: StandingRow[] }) {
  const row = race.find((item) => item.seller.id === me.id);
  const { day, lastDay, left } = daysLeft(getToday());
  if (!row) return null;

  const ahead = race[row.position - 2];
  const behind = race[row.position];
  const gap =
    row.position === 1
      ? behind
        ? `${formatScore(row.value - behind.value)} de nota na frente de ${behind.seller.name.split(" ")[0]}`
        : "Na liderança"
      : ahead
        ? `${formatScore(ahead.value - row.value)} de nota para passar ${ahead.seller.name.split(" ")[0]}`
        : "";

  return (
    <Link href="/gp" className="chamfer group relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-4">
      <span aria-hidden className="checker absolute inset-x-0 top-0 h-2" />
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-muted">Você no {gpName(getCurrentMonth())}</span>
          <span className="race text-6xl leading-none tabular-nums">P{row.position}</span>
        </div>
        <div className="flex flex-col items-end text-right">
          <span className="text-sm font-medium text-muted">Nota do mês</span>
          <span className="race text-4xl leading-none tabular-nums">{formatScore(row.value)}</span>
        </div>
      </div>
      <p className="text-base font-semibold">{gap}</p>
      <div className="flex flex-col gap-1.5">
        <div className="flex h-2 gap-0.5" aria-hidden>
          {Array.from({ length: lastDay }, (_, index) => (
            <span key={index} className={`flex-1 -skew-x-12 ${index < day ? "bg-ink" : "bg-line"}`} />
          ))}
        </div>
        <span className="flex items-center justify-between text-sm text-muted">
          {pluralize(left, "dia", "dias")} para a bandeirada
          <span className="flex items-center gap-0.5 font-semibold text-ink">
            Ver corrida
            <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
          </span>
        </span>
      </div>
    </Link>
  );
}

/** Gerente: atalho para a Gestão (ele não corre). Loja nova: o primeiro passo é cadastrar a equipe. */
function ManagerShortcut({ empty }: { empty: boolean }) {
  return (
    <Link href={empty ? "/equipe" : "/gestao"} className="chamfer relative flex items-center gap-3 overflow-hidden bg-surface-1 p-4">
      <span aria-hidden className="checker absolute inset-x-0 top-0 h-2" />
      <Settings2 className="size-6 shrink-0 text-kerb-red" strokeWidth={1.5} aria-hidden />
      <span className="flex flex-1 flex-col pt-1">
        <span className="font-semibold">{empty ? "Cadastre a sua equipe" : "Gestão"}</span>
        <span className="text-sm text-muted">
          {empty ? "Crie o login de cada vendedor para a corrida começar." : "Lance vendas, encerre o GP e cuide da equipe."}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

function ChooseDriver() {
  return (
    <Link href="/eu" className="chamfer flex items-center gap-3 bg-surface-1 p-4">
      <UserRound className="size-6 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
      <span className="flex flex-1 flex-col">
        <span className="font-semibold">Quem é você?</span>
        <span className="text-sm text-muted">Escolha o seu nome para ver a sua posição e a sua garagem.</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

/** Quantas linhas da corrida aparecem na Início. */
const TOP_ROWS = 3;

/** Os três primeiros e, se você estiver mais atrás, a sua linha. */
function TopOfRace({ race, meId }: { race: StandingRow[]; meId?: string }) {
  const top = race.slice(0, TOP_ROWS);
  const mine = race.find((row) => row.seller.id === meId);
  const rows = mine && mine.position > TOP_ROWS ? [...top, mine] : top;
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="top-title" className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
      <h2 id="top-title" className="race text-lg">
        Na frente
      </h2>
      <ol className="flex flex-col gap-1.5">
        {rows.map((row) => {
          const isMe = row.seller.id === meId;
          return (
            <li key={row.seller.id}>
              {isMe && row.position > TOP_ROWS + 1 && (
                <span aria-hidden className="block pb-1.5 text-center text-muted">
                  ···
                </span>
              )}
              <Link
                href={`/vendedores/${row.seller.id}`}
                className={`flex h-13 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-surface-2 ${
                  isMe ? "bg-surface-2 shadow-[inset_3px_0_0_var(--color-kerb-red)]" : "bg-night/55"
                }`}
              >
                <PositionChip position={row.position} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                  {row.seller.name}
                  {isMe && <span className="ml-1.5 text-xs font-semibold text-gold">você</span>}
                </span>
                <span className="text-base font-bold tabular-nums">{formatScore(row.value)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <Link href="/gp" className="flex h-11 items-center justify-center gap-0.5 rounded-xl bg-surface-2 text-sm font-semibold">
        Classificação completa
        <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
      </Link>
    </section>
  );
}

function HomeSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-6 pt-1">
      <div className="h-8 w-40 animate-pulse rounded-md bg-surface-1" />
      <div className="h-48 animate-pulse rounded-md bg-surface-1" />
      <div className="h-64 animate-pulse rounded-md bg-surface-1" />
    </div>
  );
}
