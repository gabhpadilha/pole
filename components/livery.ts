import type { CSSProperties } from "react";

export type DriverColor = {
  /** De 1 a 20: id salvo no cadastro do vendedor. */
  id: number;
  name: string;
  hex: string;
  /** Quando a cor é clara, o texto em cima dela precisa ser escuro. */
  darkText: boolean;
};

/**
 * As 20 cores oficiais de piloto no Pole.
 * Escolhidas para se destacar no fundo grafite e não confundir um carro com outro na pista.
 * O gestor atribui uma cor a cada vendedor na tela Equipe.
 */
export const DRIVER_COLORS: readonly DriverColor[] = [
  { id: 1, name: "Vermelho Corrida", hex: "#e8202a", darkText: false },
  { id: 2, name: "Laranja Papaya", hex: "#ff7a1a", darkText: true },
  { id: 3, name: "Amarelo Ouro", hex: "#ffc93c", darkText: true },
  { id: 4, name: "Verde Limão", hex: "#9be34a", darkText: true },
  { id: 5, name: "Ciano Turbo", hex: "#2ec4e6", darkText: true },
  { id: 6, name: "Rosa Neon", hex: "#e85dba", darkText: true },
  { id: 7, name: "Azul Elétrico", hex: "#3b82f6", darkText: false },
  { id: 8, name: "Roxo Pista", hex: "#9b5de5", darkText: false },
  { id: 9, name: "Esmeralda", hex: "#10b981", darkText: true },
  { id: 10, name: "Coral", hex: "#ff5e5b", darkText: false },
  { id: 11, name: "Turquesa", hex: "#14b8a6", darkText: true },
  { id: 12, name: "Âmbar", hex: "#f59e0b", darkText: true },
  { id: 13, name: "Violeta", hex: "#c084fc", darkText: true },
  { id: 14, name: "Celeste", hex: "#38bdf8", darkText: true },
  { id: 15, name: "Menta", hex: "#4ade80", darkText: true },
  { id: 16, name: "Carmim", hex: "#be123c", darkText: false },
  { id: 17, name: "Índigo", hex: "#6366f1", darkText: false },
  { id: 18, name: "Lima", hex: "#d4ff3a", darkText: true },
  { id: 19, name: "Fúcsia", hex: "#d946ef", darkText: false },
  { id: 20, name: "Prata Titânio", hex: "#cbd5e1", darkText: true },
];

export function getDriverColor(livery: number): DriverColor {
  const index = (((Math.round(livery) - 1) % DRIVER_COLORS.length) + DRIVER_COLORS.length) % DRIVER_COLORS.length;
  return DRIVER_COLORS[index] ?? DRIVER_COLORS[0];
}

export function liveryFill(livery: number): string {
  return getDriverColor(livery).hex;
}

export function liveryTextFill(livery: number): string {
  return getDriverColor(livery).darkText ? "var(--color-on-bright)" : "var(--color-on-red)";
}

/** Estilo pronto para plaquinha, número ou barra na cor do piloto. */
export function liveryStyle(livery: number): CSSProperties {
  return {
    backgroundColor: liveryFill(livery),
    color: liveryTextFill(livery),
  };
}
