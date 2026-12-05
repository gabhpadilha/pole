import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { CarFront, ChevronRight, Crown, Flag, Trophy } from "lucide-react";
import { MiniCard } from "@/components/mini-card";
import { PositionChip } from "@/components/position-chip";
import { CARD_MONTH, getCardPosition, getDefaultSettings, getSellerNumbers } from "@/lib/card-data";
import { CURRENT_MONTH, DEMO_TODAY, getSeller } from "@/lib/data";
import { gpName, monthName, pluralize } from "@/lib/format";
import { CARS, LAUNCHES } from "@/lib/garage";
import { ME_COOKIE } from "@/lib/me";
import { getStandings } from "@/lib/standings";
import { getStoreRecords } from "@/lib/trophies";
import { type NewsItem, NewsSlider } from "./_components/news-slider";

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return lastDay - today.getDate();
}

function getNews(): NewsItem[] {
  const leader = getStandings(CURRENT_MONTH, "cars")[0];
  const lastWinner = getStandings(CARD_MONTH, "cars")[0];
  const record = getStoreRecords().cars;
  const launch = LAUNCHES[0];
  const items: NewsItem[] = [];
  if (launch) {
    items.push({
      href: "/objetivos",
      kicker: "Lançamento",
      title: `${launch.name} no ar`,
      text: `${CARS.length} carros para conquistar nos objetivos, 3 por tier.`,
      icon: CarFront,
      accent: "#e1252f",
    });
  }
  if (leader) {
    items.push({
      href: "/gp",
      kicker: gpName(CURRENT_MONTH),
      title: `Faltam ${daysLeft(DEMO_TODAY)} dias`,
      text: `${leader.seller.name} lidera com ${pluralize(leader.value, "carro", "carros")}.`,
      icon: Flag,
      accent: "#2ec4e6",
    });
  }
  if (lastWinner) {
    items.push({
      href: `/historico/${CARD_MONTH}`,
      kicker: "Pódio",
      title: `${lastWinner.seller.name.split(" ")[0]} venceu ${monthName(CARD_MONTH).toLowerCase()}`,
      text: `${pluralize(lastWinner.value, "carro", "carros")} no ${gpName(CARD_MONTH)}. Veja o pôster.`,
      icon: Trophy,
      accent: "#f5c542",
    });
  }
  if (record) {
    items.push({
      href: "/historico",
      kicker: "Recorde da loja",
      title: `${pluralize(record.value, "carro", "carros")} num mês`,
      text: `${record.seller.name}, em ${monthName(record.month).toLowerCase()}. Quem bate?`,
      icon: Crown,
      accent: "#9be34a",
    });
  }
  return items;
}

export default function HomePage() {
  const top3 = getStandings(CURRENT_MONTH, "cars").slice(0, 3);

  return (
    <div className="flex flex-col gap-5 pt-1">
      <Suspense fallback={<div className="h-8" />}>
        <Greeting />
      </Suspense>

      <NewsSlider items={getNews()} />

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="race text-xl">Agora no {gpName(CURRENT_MONTH)}</h2>
          <Link href="/gp" className="flex h-11 items-center gap-0.5 text-sm font-semibold text-muted">
            Corrida
            <ChevronRight className="size-4" strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
        <ol className="flex flex-col gap-1.5">
          {top3.map((row) => (
            <li key={row.seller.id}>
              <Link href={`/vendedores/${row.seller.id}`} className="chamfer-sm flex h-12 items-center gap-3 bg-surface-1 px-3">
                <PositionChip position={row.position} />
                <span className="min-w-0 flex-1 truncate font-semibold">{row.seller.name}</span>
                <span className="text-sm text-muted tabular-nums">{pluralize(row.value, "carro", "carros")}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Suspense fallback={null}>
        <MyCorner />
      </Suspense>
    </div>
  );
}

async function getMe() {
  const store = await cookies();
  return getSeller(store.get(ME_COOKIE)?.value ?? "");
}

async function Greeting() {
  const me = await getMe();
  return (
    <h1 className="race text-3xl leading-tight">
      {me ? `Fala, ${me.name.split(" ")[0]}!` : "Bem-vindo ao Pole"}
    </h1>
  );
}

/** A sua carta e o atalho para os seus objetivos, se você já disse quem é no Eu. */
async function MyCorner() {
  const me = await getMe();
  if (!me) {
    return (
      <Link href="/eu" className="chamfer flex items-center justify-between gap-3 bg-surface-1 p-4">
        <span className="flex flex-col">
          <span className="font-semibold">Ainda não sabemos quem é você</span>
          <span className="text-sm text-muted">Escolha o seu nome no Eu para ver a sua carta e a sua garagem.</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
      </Link>
    );
  }
  return (
    <section className="flex flex-col gap-2">
      <h2 className="race text-xl">Sua carta</h2>
      <div className="grid grid-cols-[42%_1fr] items-start gap-3">
        <MiniCard
          seller={me}
          numbers={getSellerNumbers(me.id)}
          defaults={getDefaultSettings()}
          label={monthName(CARD_MONTH).slice(0, 3)}
          sublabel={`P${getCardPosition(me.id)}`}
          href="/eu"
        />
        <div className="flex flex-col gap-2">
          <Link href="/eu" className="chamfer-sm flex h-12 items-center justify-between bg-surface-1 px-3 font-semibold">
            Garagem
            <ChevronRight className="size-4 text-muted" strokeWidth={1.5} aria-hidden />
          </Link>
          <Link
            href={`/objetivos?vendedor=${me.id}`}
            className="chamfer-sm flex h-12 items-center justify-between bg-surface-1 px-3 font-semibold"
          >
            Meus objetivos
            <ChevronRight className="size-4 text-muted" strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
