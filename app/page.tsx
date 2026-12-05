import { type ReactNode, Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { ChartColumn, ChevronRight, Flag, Target, Trophy, UserRound } from "lucide-react";
import { CardSummary } from "@/components/card-summary";
import { ConquestModal } from "@/components/profile/conquest-modal";
import {
  CARD_MONTH,
  getCardHistory,
  getCardPosition,
  getDefaultSettings,
  getSellerNumbers,
} from "@/lib/card-data";
import { CURRENT_MONTH, DEALERSHIP_NAME, DEMO_TODAY, type Seller, getSeller, sellers } from "@/lib/data";
import { formatMoneyShort, gpName, monthName, pluralize } from "@/lib/format";
import { CARS, LAUNCHES } from "@/lib/garage";
import { ME_COOKIE } from "@/lib/me";
import { getStandings } from "@/lib/standings";
import { getStoreRecords } from "@/lib/trophies";
import { type NewsItem, NewsSlider } from "./_components/news-slider";
import { Scoreboard } from "./_components/scoreboard";

const ACTION = "chamfer-sm flex h-11 items-center justify-center gap-2 bg-surface-2 text-sm font-semibold";

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return lastDay - today.getDate();
}

function getNews(): NewsItem[] {
  const leader = getStandings(CURRENT_MONTH, "cars")[0];
  const record = getStoreRecords().cars;
  const launch = LAUNCHES[0];
  const items: NewsItem[] = [];
  if (launch) {
    items.push({
      href: "/objetivos",
      kicker: "Lançamento",
      title: `${launch.name} no ar`,
      text: `${CARS.length} carros para conquistar nos objetivos, 3 por tier.`,
      icon: "car",
      accent: "#e1252f",
    });
  }
  if (leader) {
    items.push({
      href: "/gp",
      kicker: gpName(CURRENT_MONTH),
      title: `${leader.seller.name.split(" ")[0]} na frente`,
      text: `Lidera com ${pluralize(leader.value, "carro", "carros")}. Ainda dá tempo de passar.`,
      icon: "flag",
      accent: "#2ec4e6",
    });
  }
  if (record) {
    items.push({
      href: "/historico",
      kicker: "Recorde da loja",
      title: `${pluralize(record.value, "carro", "carros")} num mês`,
      text: `${record.seller.name}, em ${monthName(record.month).toLowerCase()}. Quem bate?`,
      icon: "crown",
      accent: "#9be34a",
    });
  }
  return items;
}

async function getMe() {
  const store = await cookies();
  return getSeller(store.get(ME_COOKIE)?.value ?? "");
}

export default function HomePage() {
  return (
    // Lê o cookie de quem é você: o conteúdo faz streaming.
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

/** A Início na ordem do Cancha Club: saudação, Agora, minha carta, novidades e Placar. */
async function HomeContent() {
  const me = await getMe();
  const defaults = getDefaultSettings();
  const carsRace = getStandings(CURRENT_MONTH, "cars");
  const accessoriesRace = getStandings(CURRENT_MONTH, "accessories");

  return (
    <div className="flex flex-col gap-6 pt-1">
      <div>
        <p className="text-sm text-muted">{DEALERSHIP_NAME}</p>
        <h1 className="race text-xl">{me ? `Fala, ${me.name.split(" ")[0]}` : "Bem-vindo ao Pole"}</h1>
      </div>

      {me && <ConquestModal seller={me} history={getCardHistory(me.id)} defaults={defaults} />}

      <NowSection me={me} />

      {me ? (
        <CardSummary
          seller={me}
          kicker="Minha carta"
          numbers={getSellerNumbers(me.id)}
          defaults={defaults}
          cardLabel={monthName(CARD_MONTH).slice(0, 3)}
          cardPosition={getCardPosition(me.id)}
          cardGpName={gpName(CARD_MONTH)}
          stats={myStats(me, carsRace, accessoriesRace)}
          actions={
            <div className="grid grid-cols-2 gap-2">
              <Link href={`/vendedores/${me.id}`} className={ACTION}>
                <ChartColumn className="size-4" strokeWidth={1.5} aria-hidden />
                Carreira
              </Link>
              <Link href={`/objetivos?vendedor=${me.id}`} className={ACTION}>
                <Target className="size-4" strokeWidth={1.5} aria-hidden />
                Objetivos
              </Link>
            </div>
          }
        />
      ) : (
        <Link href="/eu" className="chamfer flex items-center gap-3 bg-surface-1 p-4">
          <UserRound className="size-6 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          <span className="flex flex-1 flex-col">
            <span className="font-semibold">Ainda não sabemos quem é você</span>
            <span className="text-sm text-muted">Escolha o seu nome no Eu para ver a sua carta e a sua garagem.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
        </Link>
      )}

      <NewsSlider items={getNews()} />

      <Scoreboard
        cars={carsRace.map((row) => ({
          seller: row.seller,
          position: row.position,
          value: pluralize(row.value, "carro", "carros"),
        }))}
        accessories={accessoriesRace.map((row) => ({
          seller: row.seller,
          position: row.position,
          value: formatMoneyShort(row.value),
        }))}
        cards={sellers.map((seller) => ({ seller, numbers: getSellerNumbers(seller.id) }))}
        defaults={defaults}
        currentGpName={gpName(CURRENT_MONTH)}
        cardGpName={gpName(CARD_MONTH)}
        meId={me?.id}
      />
    </div>
  );
}

type Race = ReturnType<typeof getStandings>;

/** Os três blocos da carta: posição, carros e acessórios no GP em andamento. */
function myStats(me: Seller, carsRace: Race, accessoriesRace: Race) {
  const cars = carsRace.find((row) => row.seller.id === me.id);
  const accessories = accessoriesRace.find((row) => row.seller.id === me.id);
  return [
    { label: "No GP", value: cars ? `P${cars.position}` : "–", detail: `de ${carsRace.length}` },
    { label: "Carros", value: String(cars?.value ?? 0), detail: "neste GP" },
    {
      label: "Acessórios",
      value: ((accessories?.value ?? 0) / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }),
      detail: "mil reais",
    },
  ];
}

/** "Agora": o que está acontecendo e pede atenção, antes das novidades (como no Cancha). */
function NowSection({ me }: { me: Seller | undefined }) {
  const carsRace = getStandings(CURRENT_MONTH, "cars");
  const mine = me ? carsRace.find((row) => row.seller.id === me.id) : undefined;
  const winner = getStandings(CARD_MONTH, "cars")[0];
  const days = daysLeft(DEMO_TODAY);

  const raceText = mine
    ? mine.position === 1
      ? `Você lidera, ${pluralize(mine.value - (carsRace[1]?.value ?? 0), "carro", "carros")} na frente do P2.`
      : `Você está em P${mine.position}, a ${pluralize(mine.gapToLeader, "carro", "carros")} do líder.`
    : `${carsRace[0]?.seller.name ?? "Ninguém"} lidera a corrida de carros.`;

  return (
    <section aria-labelledby="now-title" className="flex flex-col gap-3">
      <h2 id="now-title" className="text-xs font-semibold tracking-[0.2em] text-kerb-red uppercase">
        Agora
      </h2>
      <NowCard
        href="/gp"
        icon={<Flag className="size-5 text-[#2ec4e6]" strokeWidth={1.5} aria-hidden />}
        title={`${gpName(CURRENT_MONTH)} fecha em ${pluralize(days, "dia", "dias")}`}
        text={raceText}
      />
      {winner && (
        <NowCard
          href={`/historico/${CARD_MONTH}`}
          icon={<Trophy className="size-5 text-gold" strokeWidth={1.5} aria-hidden />}
          title={`Saiu o pódio do ${gpName(CARD_MONTH)}`}
          text={`${winner.seller.name} venceu com ${pluralize(winner.value, "carro", "carros")}. Veja o pôster.`}
        />
      )}
    </section>
  );
}

function NowCard({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: string }) {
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
      <div className="h-12 animate-pulse rounded-md bg-surface-1" />
      <div className="h-32 animate-pulse rounded-md bg-surface-1" />
      <div className="h-96 animate-pulse rounded-md bg-surface-1" />
    </div>
  );
}
