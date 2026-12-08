import { type ReactNode, Suspense } from "react";
import Link from "next/link";
import { CarFront, ChevronRight, Crown, Package, Trophy, UserRound } from "lucide-react";
import { PositionChip } from "@/components/position-chip";
import { ConquestModal } from "@/components/profile/conquest-modal";
import { CARD_MONTH, getCardHistory, getDefaultSettings } from "@/lib/card-data";
import { getMe } from "@/lib/current-seller";
import { CURRENT_MONTH, DEMO_TODAY, type Seller } from "@/lib/data";
import { formatScore, gpName, monthName, pluralize, shortDate } from "@/lib/format";
import { CARS, LAUNCHES } from "@/lib/garage";
import { editionEndsOn, editionFor } from "@/lib/skins";
import { type StandingRow, getStandings } from "@/lib/standings";
import { getStoreRecords } from "@/lib/trophies";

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

/** Início: como você está no GP agora, quem está na frente e o que há de novo. */
async function HomeContent() {
  const me = await getMe();
  const race = getStandings(CURRENT_MONTH, "score");

  return (
    <div className="flex flex-col gap-6 pt-1">
      <h1 className="race text-xl lg:text-3xl">{me ? `Fala, ${me.name.split(" ")[0]}` : "Bem-vindo ao Pole"}</h1>

      {me && <ConquestModal seller={me} history={getCardHistory(me.id)} defaults={getDefaultSettings()} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-6 lg:col-span-7">
          {me ? <MyRace me={me} race={race} /> : <ChooseDriver />}
          <News />
        </div>
        <div className="lg:col-span-5">
          <TopOfRace race={race} meId={me?.id} />
        </div>
      </div>
    </div>
  );
}

/** O destaque da Início: a sua posição no GP em andamento. */
function MyRace({ me, race }: { me: Seller; race: StandingRow[] }) {
  const row = race.find((item) => item.seller.id === me.id);
  const { day, lastDay, left } = daysLeft(DEMO_TODAY);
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
      <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-muted">Você no {gpName(CURRENT_MONTH)}</span>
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

/** Novidades: o pódio que saiu, o lançamento de carros e o recorde da loja. */
function News() {
  const winner = getStandings(CARD_MONTH, "score")[0];
  const launch = LAUNCHES[0];
  const record = getStoreRecords().cars;
  const { edition } = editionFor(CURRENT_MONTH);

  return (
    <section aria-labelledby="news-title" className="flex flex-col gap-2">
      <h2 id="news-title" className="race text-lg">
        Novidades
      </h2>
      <NewsRow
        href="/box"
        icon={<Package className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />}
        title={`Edição ${edition.name} no Box`}
        text={`Molduras novas para a sua carta · até ${shortDate(editionEndsOn(CURRENT_MONTH))}`}
      />
      {winner && (
        <NewsRow
          href={`/historico/${CARD_MONTH}`}
          icon={<Trophy className="size-5 text-gold" strokeWidth={1.5} aria-hidden />}
          title={`${winner.seller.name} venceu o ${gpName(CARD_MONTH)}`}
          text={`Nota ${formatScore(winner.value)}. Veja o pódio.`}
        />
      )}
      {launch && (
        <NewsRow
          href="/garagem"
          icon={<CarFront className="size-5 text-kerb-red" strokeWidth={1.5} aria-hidden />}
          title={`${launch.name}: ${CARS.length} carros para conquistar`}
          text="Cada carro sai de um objetivo de venda."
        />
      )}
      {record && (
        <NewsRow
          href="/historico"
          icon={<Crown className="size-5 text-gain" strokeWidth={1.5} aria-hidden />}
          title={`Recorde da loja: ${pluralize(record.value, "carro", "carros")} num mês`}
          text={`${record.seller.name}, em ${monthName(record.month).toLowerCase()}. Quem passa?`}
        />
      )}
    </section>
  );
}

function NewsRow({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="chamfer-sm flex items-center gap-3 bg-surface-1 p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-night">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-muted">{text}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
    </Link>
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
