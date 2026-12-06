import { CURRENT_MONTH } from "@/lib/data";
import { formatMoneyShort, monthName } from "@/lib/format";
import type { Career } from "@/lib/trophies";

/** GP a GP: carros e acessórios com a posição em cada corrida. */
export function HistoryTable({ career }: { career: Career }) {
  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-3">
      <h3 id="history-title" className="race text-lg uppercase">
        GP a GP
      </h3>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-xs text-muted">
          <tr className="border-b border-line">
            <th className="py-2 font-medium">GP</th>
            <th className="py-2 text-right font-medium">Nota</th>
            <th className="py-2 text-right font-medium">Carros</th>
            <th className="py-2 text-right font-medium">Acessórios</th>
          </tr>
        </thead>
        <tbody>
          {career.months.map((line) => (
            <tr key={line.month} className="border-b border-line">
              <td className="py-2.5 font-medium">
                {monthName(line.month)}
                {line.month === CURRENT_MONTH && <span className="text-muted"> (em andamento)</span>}
              </td>
              <td className="py-2.5 text-right">
                <span className="font-semibold">{line.score}</span> <span className="text-muted">P{line.positions.score}</span>
              </td>
              <td className="py-2.5 text-right">
                {line.cars} <span className="text-muted">P{line.positions.cars}</span>
              </td>
              <td className="py-2.5 text-right">
                {formatMoneyShort(line.accessories)} <span className="text-muted">P{line.positions.accessories}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
