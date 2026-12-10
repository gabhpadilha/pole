"use server";

import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { USERNAME_PATTERN, isDemo } from "@/lib/supabase/env";
import { createClient, friendlyError } from "@/lib/supabase/server";
import { type EconomyRules, isValidEconomyRules, parseMissionSettings } from "@/lib/economy";

/** Tudo o que só o gerente faz. O banco confere de novo se quem pede é o gerente da loja. */

export type ActionResult = { ok: true; password?: string } | { ok: false; message: string };

const DEMO: ActionResult = { ok: false, message: "No modo demonstração nada é salvo." };

/** Senha de 10 caracteres sem letras que confundem (0/O, 1/l/I). */
function newPassword(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join("");
}

async function myStoreId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data } = await supabase.from("perfis").select("loja_id").eq("user_id", auth?.claims.sub ?? "").maybeSingle();
  return (data?.loja_id as string | undefined) ?? null;
}

// ---------- Equipe ----------

export async function createSeller(input: { name: string; number: number; username: string }): Promise<ActionResult> {
  if (isDemo) return DEMO;
  const name = input.name.trim();
  const username = input.username.trim().toLowerCase();
  if (!name) return { ok: false, message: "Escreva o nome do vendedor." };
  if (!Number.isInteger(input.number) || input.number < 0 || input.number > 999) {
    return { ok: false, message: "O número de corrida vai de 0 a 999." };
  }
  if (!USERNAME_PATTERN.test(username)) {
    return { ok: false, message: "O usuário usa só letras minúsculas, números, ponto ou hífen (de 2 a 30)." };
  }
  const password = newPassword();
  const supabase = await createClient();
  const { error } = await supabase.rpc("criar_vendedor", {
    p_nome: name,
    p_numero: input.number,
    p_usuario: username,
    p_senha: password,
  });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para cadastrar. Tente de novo.") };
  refresh();
  return { ok: true, password };
}

export async function editSeller(input: { id: string; name: string; number: number }): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!input.name.trim()) return { ok: false, message: "Escreva o nome do vendedor." };
  if (!Number.isInteger(input.number) || input.number < 0 || input.number > 999) {
    return { ok: false, message: "O número de corrida vai de 0 a 999." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("editar_vendedor", { p_perfil: input.id, p_nome: input.name, p_numero: input.number });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar. Tente de novo.") };
  refresh();
  return { ok: true };
}

export async function resetPassword(id: string): Promise<ActionResult> {
  if (isDemo) return DEMO;
  const password = newPassword();
  const supabase = await createClient();
  const { error } = await supabase.rpc("redefinir_senha", { p_perfil: id, p_senha: password });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para gerar a senha. Tente de novo.") };
  return { ok: true, password };
}

export async function setSellerActive(id: string, active: boolean): Promise<ActionResult> {
  if (isDemo) return DEMO;
  const supabase = await createClient();
  const { error } = await supabase.rpc(active ? "religar_vendedor" : "desligar_vendedor", { p_perfil: id });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar. Tente de novo.") };
  refresh();
  return { ok: true };
}

// ---------- Vendas ----------

export type SaleInput = {
  sellerId: string;
  date: string;
  model: string;
  kind: "0km" | "seminovo";
  stockSince: string;
  accessories: number;
  isFinanced: boolean;
  financeReturn: number;
  tradeIn: { model: string; appraisal: number; paid: number } | null;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function addSale(sale: SaleInput): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!DATE.test(sale.date) || (sale.stockSince && !DATE.test(sale.stockSince))) return { ok: false, message: "Confira as datas." };
  const storeId = await myStoreId();
  if (!storeId) return { ok: false, message: "Entre de novo para lançar a venda." };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data: me } = await supabase.from("perfis").select("id").eq("user_id", auth?.claims.sub ?? "").maybeSingle();
  const { error } = await supabase.from("vendas").insert({
    loja_id: storeId,
    vendedor_id: sale.sellerId,
    data: sale.date,
    modelo: sale.model.trim().slice(0, 80) || null,
    tipo: sale.kind,
    estoque_desde: sale.stockSince || null,
    acessorios: Math.max(0, sale.accessories || 0),
    financiado: sale.isFinanced,
    retorno: sale.isFinanced ? Math.max(0, sale.financeReturn || 0) : 0,
    troca: sale.tradeIn,
    origem: "manual",
    criado_por: me?.id ?? null,
  });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para lançar a venda. Tente de novo.") };
  refresh();
  return { ok: true };
}

const ID = /^[0-9a-f-]{36}$/;

/** Corrige uma venda. O banco recusa se o GP dela (o de antes ou o novo) já foi encerrado. */
export async function updateSale(id: string, sale: SaleInput & { isCar: boolean }): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!ID.test(id)) return { ok: false, message: "Venda inválida." };
  if (!DATE.test(sale.date) || (sale.stockSince && !DATE.test(sale.stockSince))) return { ok: false, message: "Confira as datas." };
  const changes = sale.isCar
    ? {
        vendedor_id: sale.sellerId,
        data: sale.date,
        modelo: sale.model.trim().slice(0, 80) || null,
        tipo: sale.kind,
        estoque_desde: sale.stockSince || null,
        acessorios: Math.max(0, sale.accessories || 0),
        financiado: sale.isFinanced,
        retorno: sale.isFinanced ? Math.max(0, sale.financeReturn || 0) : 0,
        troca: sale.tradeIn,
      }
    : { vendedor_id: sale.sellerId, data: sale.date, acessorios: Math.max(0, sale.accessories || 0) };
  const supabase = await createClient();
  const { data, error } = await supabase.from("vendas").update(changes).eq("id", id).select("id");
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar a venda. Tente de novo.") };
  if (!data?.length) return { ok: false, message: "Essa venda não existe mais." };
  refresh();
  return { ok: true };
}

/** Apaga uma venda de GP aberto. */
export async function deleteSale(id: string): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!ID.test(id)) return { ok: false, message: "Venda inválida." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("vendas").delete().eq("id", id).select("id");
  if (error) return { ok: false, message: friendlyError(error, "Não deu para apagar a venda. Tente de novo.") };
  if (!data?.length) return { ok: false, message: "Essa venda não existe mais." };
  refresh();
  return { ok: true };
}

/** Desfaz uma importação inteira: todas as linhas da planilha lançadas juntas (mesma hora). */
export async function deleteImport(createdAt: string): Promise<ActionResult & { count?: number }> {
  if (isDemo) return DEMO;
  if (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt))) return { ok: false, message: "Importação inválida." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("vendas").delete().eq("origem", "planilha").eq("criado_em", createdAt).select("id");
  if (error) return { ok: false, message: friendlyError(error, "Não deu para apagar a importação. Nada saiu; tente de novo.") };
  if (!data?.length) return { ok: false, message: "Essa importação não existe mais." };
  refresh();
  return { ok: true, count: data.length };
}

export type ImportedSale = { sellerId: string; date: string; kind: "car" | "accessory"; value: number };

/** "03/12/2026" ou "2026-12-03" → "2026-12-03". */
function isoDate(text: string): string | null {
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  return DATE.test(text.trim()) ? text.trim() : null;
}

/** Lança as linhas da planilha: carro vira venda; acessório avulso vira linha só de acessório. */
export async function importSales(rows: ImportedSale[]): Promise<ActionResult & { count?: number }> {
  if (isDemo) return DEMO;
  if (rows.length === 0 || rows.length > 2000) return { ok: false, message: "A planilha precisa ter de 1 a 2.000 vendas." };
  const storeId = await myStoreId();
  if (!storeId) return { ok: false, message: "Entre de novo para importar." };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data: me } = await supabase.from("perfis").select("id").eq("user_id", auth?.claims.sub ?? "").maybeSingle();
  const records = [];
  for (const row of rows) {
    const date = isoDate(row.date);
    if (!date) return { ok: false, message: `Data que não deu para ler: "${row.date}". Use dia/mês/ano.` };
    records.push({
      loja_id: storeId,
      vendedor_id: row.sellerId,
      data: date,
      e_veiculo: row.kind === "car",
      acessorios: row.kind === "accessory" ? Math.max(0, row.value) : 0,
      origem: "planilha",
      criado_por: me?.id ?? null,
    });
  }
  const { error } = await supabase.from("vendas").insert(records);
  if (error) return { ok: false, message: friendlyError(error, "Não deu para importar. Nada foi lançado; tente de novo.") };
  refresh();
  return { ok: true, count: records.length };
}

// ---------- Regras e GP ----------

export async function saveRules(settings: unknown): Promise<ActionResult> {
  if (isDemo) return DEMO;
  const supabase = await createClient();
  const { error } = await supabase.rpc("salvar_regras", { p_settings: settings });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar as regras. Tente de novo.") };
  refresh();
  return { ok: true };
}

/** Liga ou desliga as missões da semana e guarda os desafios, as metas e as fichas de cada um. */
export async function saveMissionSettings(input: unknown): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (typeof input !== "object" || input === null) return { ok: false, message: "Confira as missões." };
  const { enabled, rules } = input as Record<string, unknown>;
  const settings = parseMissionSettings(enabled, rules);
  if (!Array.isArray(rules) || settings.rules.length !== rules.length) {
    return { ok: false, message: "Confira a meta e as fichas de cada missão." };
  }
  if (enabled === true && settings.rules.length === 0) return { ok: false, message: "Escolha pelo menos uma missão para ligar." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("salvar_missoes", { p_ligadas: enabled === true, p_itens: settings.rules });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar as missões. Tente de novo.") };
  refresh();
  return { ok: true };
}

/** Guarda as fichas das vendas e os prêmios do GP. Valem do GP atual em diante. */
export async function saveEconomyRules(input: unknown): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!isValidEconomyRules(input)) return { ok: false, message: "Confira os valores: fichas de 0 a 50 e mínimo de 0 a 20 carros." };
  const rules: EconomyRules = {
    sales: { car: input.sales.car, withAccessory: input.sales.withAccessory, financed: input.sales.financed },
    prizes: {
      first: input.prizes.first,
      podium: input.prizes.podium,
      upper: input.prizes.upper,
      lower: input.prizes.lower,
      minCars: input.prizes.minCars,
    },
  };
  const supabase = await createClient();
  const { error } = await supabase.rpc("salvar_economia", { p_settings: rules });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para salvar. Tente de novo.") };
  refresh();
  return { ok: true };
}

/** Encerra o GP (AAAA-MM) e entrega os prêmios. `ranking`: a classificação inteira, do P1 ao último. */
export async function closeGp(month: string, ranking: string[]): Promise<ActionResult> {
  if (isDemo) return DEMO;
  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, message: "GP inválido." };
  if (!Array.isArray(ranking) || ranking.length > 200 || ranking.some((id) => typeof id !== "string")) {
    return { ok: false, message: "Confira a classificação." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("encerrar_gp", { p_mes: `${month}-01`, p_podio: ranking });
  if (error) return { ok: false, message: friendlyError(error, "Não deu para encerrar o GP. Tente de novo.") };
  refresh();
  return { ok: true };
}
