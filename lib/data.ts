/**
 * Dados fictícios do protótipo. Nada aqui é da concessionária: servem só
 * para o gestor ver como a corrida, o perfil e o histórico ficam cheios.
 */

export type Seller = {
  id: string;
  name: string;
  raceNumber: number;
  /** De 1 a 20: a cor do piloto, atribuída pelo gestor no cadastro. */
  livery: number;
};

export type MonthResult = {
  /** Mês no formato AAAA-MM. */
  month: string;
  cars: number;
  /** Acessórios vendidos no mês, em reais. */
  accessories: number;
  /** Quantos desses carros saíram com pelo menos um acessório. */
  carsWithAccessories: number;
  /** Quantos carros saíram financiados pela loja (F&I). */
  carsFinanced: number;
  /** Retorno do banco nos financiamentos, em reais. */
  financeReturn: number;
  /** Soma do valor dos carros vendidos, em reais. */
  carsRevenue: number;
};

export const DEALERSHIP_NAME = "Concessionária Exemplo";

/** "Hoje" do protótipo: o GP de dezembro está no meio. */
export const DEMO_TODAY = new Date(2026, 11, 18);

/** Meta do circuito: 20 casas por volta. */
export const LAP_SQUARES = 20;
/** Na corrida de acessórios, cada casa vale R$ 1.000. */
export const ACCESSORIES_PER_SQUARE = 1000;

export const sellers: Seller[] = [
  { id: "marcos", name: "Marcos Ramos", raceNumber: 7, livery: 1 },
  { id: "ana", name: "Ana Paula", raceNumber: 11, livery: 2 },
  { id: "rafael", name: "Rafael Costa", raceNumber: 23, livery: 3 },
  { id: "juliana", name: "Juliana Rocha", raceNumber: 5, livery: 4 },
  { id: "diego", name: "Diego Martins", raceNumber: 44, livery: 5 },
  { id: "camila", name: "Camila Souza", raceNumber: 16, livery: 6 },
  { id: "bruno", name: "Bruno Lima", raceNumber: 3, livery: 7 },
  { id: "fernanda", name: "Fernanda Alves", raceNumber: 88, livery: 8 },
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
/** Valor médio dos carros de cada vendedor (quem vende mais SUV tem ticket maior), na ordem de `sellers`. */
const averageCarPrice = [128000, 112000, 141000, 99000, 119000, 106000, 96000, 134000];
/** Variação do ticket de um mês para o outro, para os meses não ficarem iguais. */
const monthPriceSwing: Record<string, number> = {
  "2026-06": 0.97,
  "2026-07": 1.02,
  "2026-08": 0.99,
  "2026-09": 1.03,
  "2026-10": 1.05,
  "2026-11": 1.01,
  "2026-12": 0.98,
};

function revenue(index: number, cars: number, month: string) {
  return Math.round(cars * (averageCarPrice[index] ?? 110000) * (monthPriceSwing[month] ?? 1));
}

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
        carsRevenue: revenue(index, cars[index] ?? 0, month),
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
        carsRevenue: revenue(index, yesterdayCars[index] ?? 0, CURRENT_MONTH),
      },
    ]),
  );
}

export function getSeller(id: string): Seller | undefined {
  return sellers.find((seller) => seller.id === id);
}
