/** Chaves do que o protótipo guarda no aparelho. */
export const SETTINGS_KEY = "pole:regras";

export function photoKey(sellerId: string) {
  return `pole:foto:${sellerId}`;
}
