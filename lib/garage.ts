/**
 * Garagem: a nota da carta vira a classe do carro, como as classes do Forza.
 * Cada classe que o vendedor alcança num GP destrava um carro para sempre.
 */

export type CarClass = "D" | "C" | "B" | "A" | "S" | "X";

export type GarageCar = {
  carClass: CarClass;
  /** Nota mínima da carta para chegar na classe. */
  minScore: number;
  name: string;
  /** Cor da plaquinha da classe. */
  color: string;
};

/** Da mais fraca para a mais forte. As artes dos carros vêm do Gemini depois. */
export const GARAGE: GarageCar[] = [
  { carClass: "D", minScore: 0, name: "Kart de rua", color: "#5bc8b8" },
  { carClass: "C", minScore: 55, name: "Hatch envenenado", color: "#f5c542" },
  { carClass: "B", minScore: 70, name: "Sedã turbo", color: "#ff8a3d" },
  { carClass: "A", minScore: 80, name: "GT de pista", color: "#e1252f" },
  { carClass: "S", minScore: 90, name: "Protótipo", color: "#9b6bff" },
  { carClass: "X", minScore: 100, name: "Hiper lenda", color: "#3dd68c" },
];

export function carForScore(score: number): GarageCar {
  return [...GARAGE].reverse().find((car) => score >= car.minScore) ?? GARAGE[0];
}

export function getCar(carClass: string | null): GarageCar | undefined {
  return GARAGE.find((car) => car.carClass === carClass);
}
