/** Classes de cor de cada livery. A 1 leva texto branco; as outras, texto escuro. */
const LIVERIES = [
  "bg-livery-1 text-on-red",
  "bg-livery-2 text-on-bright",
  "bg-livery-3 text-on-bright",
  "bg-livery-4 text-on-bright",
  "bg-livery-5 text-on-bright",
  "bg-livery-6 text-on-bright",
];

const LIVERY_FILLS = [
  "var(--color-livery-1)",
  "var(--color-livery-2)",
  "var(--color-livery-3)",
  "var(--color-livery-4)",
  "var(--color-livery-5)",
  "var(--color-livery-6)",
];

export function liveryClass(livery: number): string {
  return LIVERIES[(livery - 1) % LIVERIES.length] ?? LIVERIES[0];
}

export function liveryFill(livery: number): string {
  return LIVERY_FILLS[(livery - 1) % LIVERY_FILLS.length] ?? LIVERY_FILLS[0];
}

export function liveryTextFill(livery: number): string {
  return livery % 6 === 1 ? "var(--color-on-red)" : "var(--color-on-bright)";
}
