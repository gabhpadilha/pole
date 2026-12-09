/** Tipos que valem no servidor e no navegador. */

export type Seller = {
  id: string;
  name: string;
  raceNumber: number;
  /** Endereço da foto da carta (assinado, vale 1 hora), ou null. */
  photoUrl: string | null;
  /** Carro dos objetivos que o piloto escolheu para a pista (garagem antiga), ou null. */
  chosenCar: string | null;
  /** Par carro + carta ativo na carta, ou null para o padrão. */
  equipped: string | null;
  /** Quantos carros dos pacotes o piloto tem. */
  collectionCount: number;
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
};

export type Role = "gerente" | "vendedor";
