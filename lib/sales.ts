import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentMonth, getResults, getSellers, getToday, isDemoMode } from "@/lib/store";
import { isoDay } from "@/lib/format";

/** Uma venda como o gerente vê no histórico. `isCar = false` é acessório avulso (vem da planilha). */
export type SaleRecord = {
  id: string;
  sellerId: string;
  date: string;
  isCar: boolean;
  model: string;
  kind: "0km" | "seminovo";
  stockSince: string;
  accessories: number;
  isFinanced: boolean;
  financeReturn: number;
  tradeIn: { model: string; appraisal: number; paid: number } | null;
  origin: "manual" | "planilha";
  /** Quando foi lançada (ISO). As linhas de uma mesma importação têm a mesma hora. */
  createdAt: string;
};

type Row = {
  id: string;
  vendedor_id: string;
  data: string;
  e_veiculo: boolean;
  modelo: string | null;
  tipo: string | null;
  estoque_desde: string | null;
  acessorios: number | string | null;
  financiado: boolean | null;
  retorno: number | string | null;
  troca: unknown;
  origem: string | null;
  criado_em: string;
};

const COLUMNS = "id, vendedor_id, data, e_veiculo, modelo, tipo, estoque_desde, acessorios, financiado, retorno, troca, origem, criado_em";

function tradeIn(value: unknown): SaleRecord["tradeIn"] {
  if (typeof value !== "object" || value === null) return null;
  const { model, appraisal, paid } = value as Record<string, unknown>;
  return { model: typeof model === "string" ? model : "", appraisal: Number(appraisal) || 0, paid: Number(paid) || 0 };
}

function toRecord(row: Row): SaleRecord {
  return {
    id: row.id,
    sellerId: row.vendedor_id,
    date: row.data,
    isCar: row.e_veiculo,
    model: row.modelo ?? "",
    kind: row.tipo === "seminovo" ? "seminovo" : "0km",
    stockSince: row.estoque_desde ?? "",
    accessories: Number(row.acessorios) || 0,
    isFinanced: Boolean(row.financiado),
    financeReturn: Number(row.retorno) || 0,
    tradeIn: tradeIn(row.troca),
    origin: row.origem === "planilha" ? "planilha" : "manual",
    createdAt: row.criado_em,
  };
}

/** As vendas de um mês (AAAA-MM), da mais nova para a mais antiga. Chame `loadStore()` antes. */
export async function loadSales(month: string): Promise<SaleRecord[]> {
  if (isDemoMode()) return demoSales(month);
  const [year, number] = month.split("-").map(Number);
  const next = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
  const { data, error } = await (await createClient())
    .from("vendas")
    .select(COLUMNS)
    .gte("data", `${month}-01`)
    .lt("data", `${next}-01`)
    .order("data", { ascending: false })
    .order("criado_em", { ascending: false });
  if (error) throw new Error("Não deu para ler as vendas.");
  return (data as Row[]).map(toRecord);
}

/** Uma venda pelo id, ou null. */
export async function loadSale(id: string): Promise<SaleRecord | null> {
  if (isDemoMode()) {
    for (const month of [getCurrentMonth()]) {
      const found = demoSales(month).find((sale) => sale.id === id);
      if (found) return found;
    }
    return null;
  }
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data, error } = await (await createClient()).from("vendas").select(COLUMNS).eq("id", id).maybeSingle();
  if (error || !data) return null;
  return toRecord(data as Row);
}

/** Uma importação: as linhas da planilha lançadas juntas (mesma hora). */
export type ImportBatch = { createdAt: string; rows: number; cars: number; accessories: number };

export function importBatches(sales: SaleRecord[]): ImportBatch[] {
  const batches = new Map<string, ImportBatch>();
  for (const sale of sales) {
    if (sale.origin !== "planilha") continue;
    const batch = batches.get(sale.createdAt) ?? { createdAt: sale.createdAt, rows: 0, cars: 0, accessories: 0 };
    batch.rows += 1;
    if (sale.isCar) batch.cars += 1;
    batch.accessories += sale.accessories;
    batches.set(sale.createdAt, batch);
  }
  return [...batches.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ---------- Demonstração: vendas inventadas a partir dos totais do mês ----------

const DEMO_MODELS = ["HB20 Comfort 1.0", "HB20S Platinum", "Creta Action", "Creta Ultimate", "Tucson GLS", "HB20 Sense", "Kona Hybrid"];

function demoSales(month: string): SaleRecord[] {
  const today = isoDay(getToday());
  const lastDay = month === today.slice(0, 7) ? Number(today.slice(8, 10)) : 28;
  const results = getResults(month);
  const sales: SaleRecord[] = [];
  getSellers().forEach((seller, s) => {
    const result = results.get(seller.id);
    if (!result || result.cars === 0) return;
    for (let i = 0; i < result.cars; i++) {
      const day = Math.max(1, lastDay - ((i * 3 + s * 2) % lastDay));
      const date = `${month}-${String(day).padStart(2, "0")}`;
      const fromSheet = (i + s) % 4 === 3;
      const withAccessory = i < result.carsWithAccessories;
      sales.push({
        id: `demo-${month}-${seller.id}-${i}`,
        sellerId: seller.id,
        date,
        isCar: true,
        model: fromSheet ? "" : DEMO_MODELS[(i + s) % DEMO_MODELS.length],
        kind: (i + s) % 5 === 4 ? "seminovo" : "0km",
        stockSince: "",
        accessories: withAccessory && !fromSheet ? Math.round(result.accessories / Math.max(1, result.carsWithAccessories) / 10) * 10 : 0,
        isFinanced: !fromSheet && i < result.carsFinanced,
        financeReturn: 0,
        tradeIn: null,
        origin: fromSheet ? "planilha" : "manual",
        createdAt: fromSheet ? `${month}-${String(Math.min(lastDay, 15)).padStart(2, "0")}T17:40:00.000Z` : `${date}T${String(10 + (i % 8)).padStart(2, "0")}:15:00.000Z`,
      });
    }
  });
  return sales.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}
