import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Radio } from "lucide-react";
import { getCurrentMonth, getResults, getSellers, getToday, getYesterdayResults } from "@/lib/store";
import { formatMoneyShort, gpName, pluralize } from "@/lib/format";
import { getMe } from "@/lib/current-seller";
import { getStandings } from "@/lib/standings";
import { GpBoard } from "./_components/gp-board";

export const metadata = { title: "Corrida · Pole" };

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return { day: today.getDate(), lastDay, left: lastDay - today.getDate() };
}

const CAR_MARKS = [10, 15, 20];

/** O "rádio da corrida": o que aconteceu desde ontem, em frases de narrador. */
function getRadio(leaderName: string, secondName: string, leaderGained: boolean): string[] {
  const today = getResults(getCurrentMonth());
  const yesterday = getYesterdayResults();
  const lines: string[] = [];
  if (leaderGained) lines.push(`${leaderName} ultrapassa ${secondName} e assume a P1.`);
  for (const seller of getSellers()) {
    const now = today.get(seller.id)?.cars ?? 0;
    const before = yesterday.get(seller.id)?.cars ?? 0;
    const mark = CAR_MARKS.find((value) => before < value && now >= value);
    if (mark) lines.push(`${seller.name} chega a ${mark} carros no mês.`);
  }
  return lines;
}

export default function GpPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <GpContent />
    </Suspense>
  );
}

/** A pista sabe quem é você: o seu balão ganha destaque. */
async function GpContent() {
  const me = await getMe();
  const currentMonth = getCurrentMonth();
  const { day, lastDay, left } = daysLeft(getToday());
  const rows = getStandings(currentMonth, "score", { withGains: true });
  const mostCars = getStandings(currentMonth, "cars")[0];
  const mostAccessories = getStandings(currentMonth, "accessories")[0];
  const [leader, second] = rows;
  const radio = leader && second ? getRadio(leader.seller.name, second.seller.name, leader.gained > 0) : [];

  return (
    <div className="flex flex-col gap-4 pt-1">
      <section className="chamfer relative overflow-hidden bg-surface-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted">
              Dia {day} de {lastDay}
            </p>
            <h1 className="race text-3xl leading-none">{gpName(currentMonth)}</h1>
          </div>
          <div className="text-right">
            <p className="race text-4xl leading-none text-kerb-red tabular-nums">{left}</p>
            <p className="text-xs font-medium text-muted">{left === 1 ? "dia para a bandeirada" : "dias para a bandeirada"}</p>
          </div>
        </div>
        {/* Uma barra por dia, como o conta-giros: os dias que já correram acendem. */}
        <div className="mt-3 flex h-3 gap-0.5" aria-hidden>
          {Array.from({ length: lastDay }, (_, index) => (
            <span
              key={index}
              className={`flex-1 -skew-x-12 ${index < day ? (index >= lastDay - 7 ? "bg-kerb-red" : "bg-ink") : "bg-line"}`}
            />
          ))}
        </div>
      </section>

      {radio.length > 0 && (
        <section aria-label="Rádio da corrida" className="flex gap-3 px-1">
          <Radio className="mt-0.5 size-5 shrink-0 text-kerb-red" strokeWidth={1.5} aria-hidden />
          <ul className="flex flex-col gap-1 text-sm">
            {radio.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      {rows.length > 0 ? (
        <GpBoard rows={rows} meId={me?.id} />
      ) : (
        <p className="chamfer-sm bg-surface-1 p-4 text-sm text-muted">
          O grid ainda está vazio. Quando o gerente cadastrar a equipe, os pilotos aparecem aqui.
        </p>
      )}

      {((mostCars?.value ?? 0) > 0 || (mostAccessories?.value ?? 0) > 0) && (
        <section aria-labelledby="highlights-title" className="flex flex-col gap-2">
          <h2 id="highlights-title" className="race text-lg">
            Destaques do mês
          </h2>
          <dl className="grid grid-cols-2 gap-2">
            {mostCars && mostCars.value > 0 && (
              <Highlight label="Mais carros" name={mostCars.seller.name} value={pluralize(mostCars.value, "carro", "carros")} />
            )}
            {mostAccessories && mostAccessories.value > 0 && (
              <Highlight label="Mais acessórios" name={mostAccessories.seller.name} value={formatMoneyShort(mostAccessories.value)} />
            )}
          </dl>
        </section>
      )}

      <Link href="/historico" className="chamfer-sm flex h-12 items-center justify-between bg-surface-1 px-4 font-semibold">
        GPs anteriores e recordes
        <ChevronRight className="size-5 text-muted" strokeWidth={1.5} aria-hidden />
      </Link>
    </div>
  );
}

function Highlight({ label, name, value }: { label: string; name: string; value: string }) {
  return (
    <div className="chamfer-sm flex flex-col gap-0.5 bg-surface-1 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="race text-xl leading-tight tabular-nums">{value}</dd>
      <dd className="truncate text-sm">{name}</dd>
    </div>
  );
}
