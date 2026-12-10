const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/** "2026-12-08" → "Terça, 08/12". */
export function dayLabel(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday}, ${String(date).padStart(2, "0")}/${String(month).padStart(2, "0")}`;
}

const STAMP = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Quando foi lançada, no horário da loja: "10/12, 14:32". */
export function stamp(iso: string): string {
  return STAMP.format(new Date(iso)).replace(" ", " ");
}
