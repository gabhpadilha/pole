/** Chaves do que o protótipo guarda no aparelho. */
export const SETTINGS_KEY = "pole:regras";

export function photoKey(sellerId: string) {
  return `pole:foto:${sellerId}`;
}

export function carKey(sellerId: string) {
  return `pole:carro:${sellerId}`;
}

/** Carros conquistados que o vendedor já viu no "Parabéns". */
export function seenCarsKey(sellerId: string) {
  return `pole:vistos:${sellerId}`;
}

/** GP que o gerente já encerrou (protótipo: no aparelho). */
export function closedGpKey(month: string) {
  return `pole:gp-encerrado:${month}`;
}

/** Cor do piloto (1 a 20) atribuída pelo gestor em Equipe (protótipo: no aparelho). */
export function liveryKey(sellerId: string) {
  return `pole:cor:${sellerId}`;
}

/** Fichas gastas, coleção de molduras e pacotes abertos (protótipo: no aparelho). */
export function economyKey(sellerId: string) {
  return `pole:economia:${sellerId}`;
}
