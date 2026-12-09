const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/** "2026-11" → "Novembro". */
export function monthName(month: string): string {
  const index = Number(month.slice(5, 7)) - 1;
  return MONTH_NAMES[index] ?? month;
}

/** "2026-11" → "GP de Novembro". */
export function gpName(month: string): string {
  return `GP de ${monthName(month)}`;
}

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

/** 11800 → "R$ 11.800". */
export function formatMoney(value: number): string {
  return currency.format(value);
}

/** 11800 → "R$ 11,8 mil", para caber na torre. */
export function formatMoneyShort(value: number): string {
  if (Math.abs(value) < 1000) return currency.format(value);
  const thousands = (value / 1000).toLocaleString("pt-BR", {
    maximumFractionDigits: Math.abs(value) >= 100000 ? 0 : 1,
  });
  return `R$ ${thousands} mil`;
}

export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Nota do mês nas classificações, com uma casa decimal: "79,4". Desempata à vista. */
export function formatScore(value: number): string {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Data curta para o fim da edição: 31/12/2026 → "31 de dez". */
export function shortDate(date: Date): string {
  return `${date.getDate()} de ${MONTH_NAMES[date.getMonth()].slice(0, 3).toLowerCase()}`;
}

/** Data em "AAAA-MM-DD", no fuso de quem chamou. */
export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
