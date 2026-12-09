/**
 * Dados fictícios do modo demonstração (sem Supabase configurado). Nada aqui é da concessionária: servem só
 * para o gestor ver como a corrida, o perfil e o histórico ficam cheios.
 */

import type { MonthResult, Seller } from "./types";

export type { MonthResult, Seller };

export const DEALERSHIP_NAME = "Concessionária Exemplo";

/** "Hoje" do protótipo: o GP de dezembro está no meio. */
export const DEMO_TODAY = new Date(2026, 11, 18);


function demo(id: string, name: string, raceNumber: number): Seller {
  return { id, name, raceNumber, photoUrl: null, chosenCar: null, equipped: null, collectionCount: 0 };
}

export const sellers: Seller[] = [
  demo("marcos", "Marcos Ramos", 7),
  demo("ana", "Ana Paula", 11),
  demo("rafael", "Rafael Costa", 23),
  demo("juliana", "Juliana Rocha", 5),
  demo("diego", "Diego Martins", 44),
  demo("camila", "Camila Souza", 16),
  demo("bruno", "Bruno Lima", 3),
  demo("fernanda", "Fernanda Alves", 88),
];

/** Meses na ordem, do mais antigo ao atual. O último está em andamento. */
export const months = [
  "2026-06",
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
] as const;

export const CURRENT_MONTH = months[months.length - 1];

/** Vendas por mês, na ordem de `sellers`. */
const carsByMonth: Record<string, number[]> = {
  "2026-06": [12, 14, 9, 10, 8, 11, 6, 7],
  "2026-07": [13, 11, 10, 12, 9, 8, 7, 9],
  "2026-08": [15, 12, 11, 9, 10, 12, 8, 6],
  "2026-09": [11, 15, 12, 13, 9, 10, 9, 8],
  "2026-10": [20, 13, 11, 12, 10, 9, 8, 10],
  "2026-11": [14, 16, 13, 11, 12, 10, 9, 8],
  "2026-12": [11, 10, 8, 7, 8, 6, 5, 4],
};

const accessoriesByMonth: Record<string, number[]> = {
  "2026-06": [9800, 15200, 6400, 11300, 5200, 8900, 4100, 7300],
  "2026-07": [10400, 12100, 7100, 14800, 6300, 7700, 5600, 8200],
  "2026-08": [12900, 13800, 8800, 9900, 7400, 11600, 6100, 5900],
  "2026-09": [8700, 16900, 9300, 13200, 6900, 9400, 7200, 7800],
  "2026-10": [15600, 14400, 8100, 12700, 8800, 8300, 6500, 9900],
  "2026-11": [11200, 18400, 10200, 12100, 9700, 9100, 7400, 8600],
  "2026-12": [12300, 11800, 5600, 8300, 6100, 4900, 3800, 4200],
};

/** Parte dos carros de cada vendedor que sai com acessório, na ordem de `sellers`. */
const accessoryAttachRate = [0.55, 0.8, 0.45, 0.7, 0.5, 0.6, 0.4, 0.65];

/** Parte dos carros de cada vendedor que sai financiada pela loja, na ordem de `sellers`. */
const financeRate = [0.64, 0.58, 0.72, 0.45, 0.4, 0.55, 0.35, 0.5];

/** Retorno médio do banco por contrato financiado, em reais. */
const RETURN_PER_CONTRACT = 1150;

function withAttach(index: number, cars: number) {
  return Math.round(cars * (accessoryAttachRate[index] ?? 0.5));
}

function financed(index: number, cars: number) {
  return Math.round(cars * (financeRate[index] ?? 0.5));
}

/** Como estava o GP atual ontem: é daqui que sai a seta de quem ganhou posição. */
const yesterdayCars = [10, 8, 8, 7, 7, 6, 5, 4];
const yesterdayAccessories = [11500, 10600, 5600, 8300, 6100, 4900, 3800, 4200];

export function getResults(month: string): Map<string, MonthResult> {
  const cars = carsByMonth[month] ?? [];
  const accessories = accessoriesByMonth[month] ?? [];
  return new Map(
    sellers.map((seller, index) => [
      seller.id,
      {
        month,
        cars: cars[index] ?? 0,
        accessories: accessories[index] ?? 0,
        carsWithAccessories: withAttach(index, cars[index] ?? 0),
        carsFinanced: financed(index, cars[index] ?? 0),
        financeReturn: financed(index, cars[index] ?? 0) * RETURN_PER_CONTRACT,
      },
    ]),
  );
}

export function getYesterdayResults(): Map<string, MonthResult> {
  return new Map(
    sellers.map((seller, index) => [
      seller.id,
      {
        month: CURRENT_MONTH,
        cars: yesterdayCars[index] ?? 0,
        accessories: yesterdayAccessories[index] ?? 0,
        carsWithAccessories: withAttach(index, yesterdayCars[index] ?? 0),
        carsFinanced: financed(index, yesterdayCars[index] ?? 0),
        financeReturn: financed(index, yesterdayCars[index] ?? 0) * RETURN_PER_CONTRACT,
      },
    ]),
  );
}

/** O gerente de exemplo: chefe de equipe (não corre; a carta é a loja contra a meta da loja). */
export const DEMO_MANAGER: Seller = {
  id: "gerente",
  name: "Paulo Mendes",
  raceNumber: 0,
  photoUrl: null,
  chosenCar: null,
  equipped: null,
  collectionCount: 0,
};

export function getSeller(id: string): Seller | undefined {
  return sellers.find((seller) => seller.id === id);
}
