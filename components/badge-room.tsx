import type { BadgeStatus } from "@/lib/badges";
import { formatMoneyShort } from "@/lib/format";
import { BadgeEmblem } from "./badge-emblem";

function progressLabel(status: BadgeStatus) {
  const { badge, progress } = status;
  const format = (value: number) =>
    badge.unit === "money" ? formatMoneyShort(value) : String(value);
  const where = badge.scope === "month" ? " este mês" : "";
  return `${format(progress)} de ${format(badge.target)}${where}`;
}

/** Sala de troféus: as insígnias ganhas brilham; as que faltam mostram o caminho. */
export function BadgeRoom({ badges }: { badges: BadgeStatus[] }) {
  const earned = badges.filter((status) => status.times > 0);
  const locked = badges.filter((status) => status.times === 0);

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid grid-cols-3 gap-x-2 gap-y-4">
        {earned.map((status) => (
          <li key={status.badge.id} className="flex flex-col items-center gap-1.5 text-center">
            <span className="relative">
              <BadgeEmblem icon={status.badge.icon} tier={status.badge.tier} earned />
              {status.times > 1 && (
                <span className="absolute -right-3 -bottom-1 -skew-x-10 rounded-sm bg-kerb-red px-1.5 text-on-red">
                  <span className="race inline-block skew-x-10 text-xs leading-5 tabular-nums">
                    ×{status.times}
                  </span>
                </span>
              )}
            </span>
            <span className="text-sm leading-tight font-semibold">{status.badge.name}</span>
            <span className="text-xs leading-tight text-muted">{status.badge.description}</span>
          </li>
        ))}
      </ul>

      {locked.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-muted">Próximas insígnias</h3>
          <ul className="flex flex-col gap-2">
            {locked.map((status) => {
              const hasProgress = status.badge.unit !== "count" || status.badge.scope === "career";
              const percent = Math.round((status.progress / status.badge.target) * 100);
              return (
                <li key={status.badge.id} className="chamfer-sm flex items-center gap-3 bg-surface-1 p-2.5">
                  <BadgeEmblem icon={status.badge.icon} tier={status.badge.tier} earned={false} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{status.badge.name}</span>
                    {hasProgress ? (
                      <>
                        <span className="mt-1 flex h-1.5 gap-px overflow-hidden" aria-hidden>
                          <span className="bg-ink" style={{ width: `${percent}%` }} />
                          <span className="flex-1 bg-line" />
                        </span>
                        <span className="mt-1 block text-xs text-muted tabular-nums">
                          {progressLabel(status)}
                        </span>
                      </>
                    ) : (
                      <span className="block text-xs text-muted">{status.badge.description}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
