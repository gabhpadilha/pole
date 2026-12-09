import type { Seller } from "./types";

/**
 * Leitura da planilha de vendas exportada do sistema da concessionária.
 * Formato do protótipo (uma venda por linha):
 *   data;vendedor;tipo;valor
 *   03/12/2026;Ana Paula;Veículo;129.900,00
 *   03/12/2026;Ana Paula;Acessório;1.250,00
 * O separador pode ser ";" ou ",". O formato real vai seguir a exportação
 * do sistema da loja, quando tivermos uma de exemplo.
 */

export type SaleKind = "car" | "accessory";

export type ParsedSale = {
  line: number;
  date: string;
  sellerName: string;
  seller: Seller | undefined;
  kind: SaleKind | undefined;
  value: number;
};

export type ImportSummary = {
  sales: ParsedSale[];
  bySeller: { seller: Seller; cars: number; accessories: number }[];
  /** Linhas que precisam de atenção: vendedor ou tipo não reconhecido. */
  problems: ParsedSale[];
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

/** "129.900,00" ou "129900.00" → 129900. */
export function parseMoney(text: string): number {
  const clean = text.replace(/[^\d,.-]/g, "");
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : clean;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}

function parseKind(text: string): SaleKind | undefined {
  const kind = normalize(text);
  if (kind.startsWith("veic") || kind === "carro") return "car";
  if (kind.startsWith("acess")) return "accessory";
  return undefined;
}

function findSeller(sellers: Seller[], name: string): Seller | undefined {
  const target = normalize(name);
  return sellers.find((seller) => normalize(seller.name) === target);
}

/** Divide uma linha respeitando campos entre aspas ("129.900,00"). */
function splitLine(line: string, separator: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (const char of line) {
    if (char === '"') quoted = !quoted;
    else if (char === separator && !quoted) {
      cells.push(cell);
      cell = "";
    } else cell += char;
  }
  cells.push(cell);
  return cells.map((value) => value.trim());
}

export function parseSalesCsv(text: string, sellers: Seller[]): ImportSummary {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  const header = lines[0] ?? "";
  const separator = header.includes(";") ? ";" : ",";
  const hasHeader = normalize(header).includes("vendedor");
  const body = hasHeader ? lines.slice(1) : lines;

  const sales: ParsedSale[] = body.map((line, index) => {
    const [date = "", sellerName = "", kind = "", value = ""] = splitLine(line, separator);
    return {
      line: index + (hasHeader ? 2 : 1),
      date,
      sellerName,
      seller: findSeller(sellers, sellerName),
      kind: parseKind(kind),
      value: parseMoney(value),
    };
  });

  const totals = new Map<string, { seller: Seller; cars: number; accessories: number }>();
  for (const sale of sales) {
    if (!sale.seller || !sale.kind) continue;
    const entry = totals.get(sale.seller.id) ?? { seller: sale.seller, cars: 0, accessories: 0 };
    if (sale.kind === "car") entry.cars += 1;
    else entry.accessories += sale.value;
    totals.set(sale.seller.id, entry);
  }

  return {
    sales,
    bySeller: [...totals.values()].sort((a, b) => b.cars - a.cars || b.accessories - a.accessories),
    problems: sales.filter((sale) => !sale.seller || !sale.kind),
  };
}
