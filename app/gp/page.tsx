import { GpTabs } from "@/components/gp-tabs";
import { Radio } from "lucide-react";
import { CURRENT_MONTH, DEMO_TODAY, getResults, getYesterdayResults, sellers } from "@/lib/data";
import { gpName } from "@/lib/format";
import { getStandings } from "@/lib/standings";
import { GpBoard } from "./_components/gp-board";

function daysLeft(today: Date) {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return { day: today.getDate(), lastDay, left: lastDay - today.getDate() };
}

const CAR_MARKS = [10, 15, 20];

/** O "rádio da corrida": o que aconteceu desde ontem, em frases de narrador. */
function getRadio(leaderName: string, secondName: string, leaderGained: boolean): string[] {
  const today = getResults(CURRENT_MONTH);
  const yesterday = getYesterdayResults();
  const lines: string[] = [];
  if (leaderGained) lines.push(`${leaderName} ultrapassa ${secondName} e assume a P1.`);
  for (const seller of sellers) {
    const now = today.get(seller.id)?.cars ?? 0;
    const before = yesterday.get(seller.id)?.cars ?? 0;
    const mark = CAR_MARKS.find((value) => before < value && now >= value);
    if (mark) lines.push(`${seller.name} passa pela casa ${mark} e ganha a insígnia de ${mark} carros.`);
  }
  return lines;
}

export default function GpPage() {
  const { day, lastDay, left } = daysLeft(DEMO_TODAY);
  const standings = {
    score: getStandings(CURRENT_MONTH, "score", { withGains: true }),
    cars: getStandings(CURRENT_MONTH, "cars", { withGains: true }),
    accessories: getStandings(CURRENT_MONTH, "accessories", { withGains: true }),
  };
  const leader = standings.score[0];
  const second = standings.score[1];
  const radio =
    leader && second ? getRadio(leader.seller.name, second.seller.name, leader.gained > 0) : [];

  return (
    <div className="flex flex-col gap-4 pt-1">
      <GpTabs />
      <section className="chamfer relative overflow-hidden bg-surface-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted">Dia {day} de {lastDay}</p>
            <h1 className="race text-3xl leading-none">{gpName(CURRENT_MONTH)}</h1>
          </div>
          <div className="text-right">
            <p className="race text-4xl leading-none tabular-nums text-kerb-red">{left}</p>
            <p className="text-xs font-medium text-muted">dias para a bandeirada</p>
          </div>
        </div>
        {/* Uma barra por dia, como o conta-giros: os dias que já correram acendem. */}
        <div className="mt-3 flex h-3 gap-0.5" aria-hidden>
          {Array.from({ length: lastDay }, (_, index) => (
            <span
              key={index}
              className={`flex-1 -skew-x-12 ${
                index < day ? (index >= lastDay - 7 ? "bg-kerb-red" : "bg-ink") : "bg-line"
              }`}
            />
          ))}
        </div>
      </section>

      {radio.length > 0 && (
        <section aria-label="Rádio da corrida" className="flex gap-3 border-l-0 px-1">
          <Radio className="mt-0.5 size-5 shrink-0 text-kerb-red" strokeWidth={1.5} aria-hidden />
          <ul className="flex flex-col gap-1 text-sm">
            {radio.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      <GpBoard standings={standings} />
    </div>
  );
}
