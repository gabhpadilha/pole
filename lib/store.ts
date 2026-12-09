import "server-only";
import { isoDay } from "@/lib/format";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import * as demo from "./data";
import { ME_COOKIE } from "./me";
import { type EconomyRules, parseEconomyRules } from "./economy";
import { type ScoreSettings, parseSettings } from "./score";
import { createClient } from "./supabase/server";
import { isDemo } from "./supabase/env";
import type { MonthResult, Role, Seller } from "./types";

/**
 * Os dados da loja de quem está usando o app, carregados uma vez por pedido
 * (`await loadStore()` no começo da página). Depois disso, as contas de
 * `lib/` leem daqui de forma síncrona. Sem Supabase configurado, vêm os dados
 * de exemplo de `lib/data.ts` (modo demonstração, nada é salvo).
 */

export type Me = {
  profileId: string;
  role: Role;
  name: string;
  username: string;
  /** O piloto, se corre: todo vendedor e o gerente marcado com `corre` no banco. */
  seller: Seller | null;
  /** A carta do chefe de equipe: o gerente que não corre (nota = a loja contra a meta da loja). */
  chief: Seller | null;
  seenCars: string[];
};

type Store = {
  demo: boolean;
  storeName: string;
  sellers: Seller[];
  /** Do mais antigo ao atual; o último está em andamento. */
  months: string[];
  today: Date;
  results: Map<string, Map<string, MonthResult>>;
  yesterday: Map<string, MonthResult>;
  closedGps: Set<string>;
  /** Regras salvas, da mais antiga à mais nova. */
  rules: { from: string; settings: unknown }[];
  /** Regras da economia salvas (fichas das vendas e prêmios do GP), da mais antiga à mais nova. */
  economy: { from: string; settings: unknown }[];
  me: Me | null;
};

const holder = cache((): { value?: Store; promise?: Promise<Store> } => ({}));

export function loadStore(): Promise<Store> {
  const box = holder();
  box.promise ??= (isDemo ? loadDemo() : loadFromDb()).then((value) => (box.value = value));
  return box.promise;
}

function store(): Store {
  const value = holder().value;
  if (!value) throw new Error("Dados da loja não carregados: chame `await loadStore()` antes.");
  return value;
}

// ---------- Leitura ----------

export const isDemoMode = () => store().demo;
export const getStoreName = () => store().storeName;
export const getSellers = () => store().sellers;
export const getSeller = (id: string) => store().sellers.find((seller) => seller.id === id);
export const getSellerIds = () => store().sellers.map((seller) => seller.id);
export const getMonths = () => store().months;
export const getCurrentMonth = () => store().months[store().months.length - 1];
export const getToday = () => store().today;
export const getMe = () => store().me;

/** GPs que já terminaram (todos menos o atual), do mais novo ao mais antigo. */
export function getClosedMonths(): string[] {
  return store().months.slice(0, -1).reverse();
}

/** O gerente já encerrou o GP (pódio revelado, vendas travadas). */
export function isGpClosed(month: string): boolean {
  const { demo: isDemoStore, closedGps } = store();
  return isDemoStore ? month < getCurrentMonth() : closedGps.has(month);
}

function zero(month: string): MonthResult {
  return { month, cars: 0, accessories: 0, carsWithAccessories: 0, carsFinanced: 0, financeReturn: 0 };
}

/** Resultado de cada piloto no mês (zerado para quem não vendeu). */
export function getResults(month: string): Map<string, MonthResult> {
  const found = store().results.get(month);
  return new Map(store().sellers.map((seller) => [seller.id, found?.get(seller.id) ?? zero(month)]));
}

/** Como estava o GP atual até ontem: é daqui que sai a seta de quem ganhou posição. */
export function getYesterdayResults(): Map<string, MonthResult> {
  const month = getCurrentMonth();
  const found = store().yesterday;
  return new Map(store().sellers.map((seller) => [seller.id, found.get(seller.id) ?? zero(month)]));
}

/** As regras salvas que valiam no mês, ou undefined (vale a padrão). */
export function savedRulesFor(month: string): unknown {
  return store().rules.filter((rule) => rule.from <= month).at(-1)?.settings;
}

/** As regras da economia que valiam no mês (fichas das vendas e prêmios do GP). */
export function economyRulesFor(month: string): EconomyRules {
  return parseEconomyRules(store().economy.filter((rule) => rule.from <= month).at(-1)?.settings);
}

export function parseSavedRules(saved: unknown, defaults: ScoreSettings): ScoreSettings {
  return saved === undefined ? defaults : parseSettings(JSON.stringify(saved), defaults);
}

// ---------- Carga ----------

/** Hoje em São Paulo, à meia-noite (o servidor roda em UTC). */
function todayInBrazil(): Date {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" })
    .format(new Date())
    .split("-")
    .map(Number);
  return new Date(year, month - 1, day);
}

async function loadDemo(): Promise<Store> {
  const jar = await cookies();
  const chosen = jar.get(ME_COOKIE)?.value ?? "";
  const seller = demo.getSeller(chosen);
  const chief = chosen === demo.DEMO_MANAGER.id ? demo.DEMO_MANAGER : null;
  return {
    demo: true,
    storeName: demo.DEALERSHIP_NAME,
    sellers: demo.sellers,
    months: [...demo.months],
    today: demo.DEMO_TODAY,
    results: new Map(demo.months.map((month) => [month, demo.getResults(month)])),
    yesterday: demo.getYesterdayResults(),
    closedGps: new Set(),
    rules: [],
    economy: [],
    me: seller
      ? { profileId: seller.id, role: "vendedor", name: seller.name, username: seller.id, seller, chief: null, seenCars: [] }
      : chief
        ? { profileId: chief.id, role: "gerente", name: chief.name, username: chief.id, seller: null, chief, seenCars: [] }
        : null,
  };
}

type ProfileRow = {
  id: string;
  user_id: string | null;
  usuario: string;
  nome: string;
  numero: number | null;
  papel: Role;
  ativo: boolean;
  foto_path: string | null;
  carro_escolhido: string | null;
  par_equipado: string | null;
  carros_vistos: string[] | null;
  corre: boolean;
};

type DayRow = {
  vendedor_id: string;
  dia: string;
  carros: number;
  acessorios: number | string;
  com_acessorio: number;
  financiados: number;
  retorno: number | string;
};

function emptyStore(today: Date): Store {
  const month = isoDay(today).slice(0, 7);
  return {
    demo: false,
    storeName: "Pole",
    sellers: [],
    months: [month],
    today,
    results: new Map(),
    yesterday: new Map(),
    closedGps: new Set(),
    rules: [],
    economy: [],
    me: null,
  };
}

async function loadFromDb(): Promise<Store> {
  const supabase = await createClient();
  await connection();
  const today = todayInBrazil();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) return emptyStore(today);

  const [profiles, shop, days, gps, rules, collection, economy] = await Promise.all([
    supabase
      .from("perfis")
      .select("id, user_id, usuario, nome, numero, papel, ativo, foto_path, carro_escolhido, par_equipado, carros_vistos, corre")
      .order("numero"),
    supabase.from("lojas").select("nome").maybeSingle(),
    supabase.rpc("vendas_por_dia"),
    supabase.from("gps").select("mes"),
    supabase.from("regras").select("vale_desde, settings").order("vale_desde"),
    supabase.rpc("colecao_da_loja"),
    supabase.from("regras_economia").select("vale_desde, settings").order("vale_desde"),
  ]);
  for (const result of [profiles, shop, days, gps, rules, collection, economy]) {
    if (result.error) throw new Error(`Não deu para ler a loja: ${result.error.message}`);
  }

  const rows = (profiles.data ?? []) as ProfileRow[];
  const mine = rows.find((row) => row.user_id === userId && row.ativo);
  if (!mine) return emptyStore(today);

  const counts = new Map(((collection.data ?? []) as { vendedor_id: string; carros: number }[]).map((row) => [row.vendedor_id, row.carros]));
  const racers = rows.filter((row) => (row.papel === "vendedor" || row.corre) && row.ativo);
  const isChief = mine.papel === "gerente" && !mine.corre;

  // Fotos: endereços assinados, num pedido só.
  const paths = [...racers, ...(isChief ? [mine] : [])].map((row) => row.foto_path).filter((path): path is string => Boolean(path));
  const photoUrls = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage.from("fotos").createSignedUrls(paths, 60 * 60);
    for (const item of signed ?? []) if (item.path && item.signedUrl) photoUrls.set(item.path, item.signedUrl);
  }

  const toSeller = (row: ProfileRow): Seller => ({
    id: row.id,
    name: row.nome,
    raceNumber: row.numero ?? 0,
    photoUrl: row.foto_path ? (photoUrls.get(row.foto_path) ?? null) : null,
    chosenCar: row.carro_escolhido,
    equipped: row.par_equipado,
    collectionCount: counts.get(row.id) ?? 0,
  });
  const sellers: Seller[] = racers.map(toSeller);

  const todayIso = isoDay(today);
  const currentMonth = todayIso.slice(0, 7);
  const results = new Map<string, Map<string, MonthResult>>();
  const yesterday = new Map<string, MonthResult>();
  const add = (target: Map<string, MonthResult>, sellerId: string, month: string, day: DayRow) => {
    const entry = target.get(sellerId) ?? zero(month);
    entry.cars += day.carros;
    entry.accessories += Number(day.acessorios);
    entry.carsWithAccessories += day.com_acessorio;
    entry.carsFinanced += day.financiados;
    entry.financeReturn += Number(day.retorno);
    target.set(sellerId, entry);
  };
  for (const day of (days.data ?? []) as DayRow[]) {
    const month = day.dia.slice(0, 7);
    if (!results.has(month)) results.set(month, new Map());
    add(results.get(month)!, day.vendedor_id, month, day);
    if (month === currentMonth && day.dia < todayIso) add(yesterday, day.vendedor_id, month, day);
  }

  const months = [...new Set([...results.keys(), currentMonth])].filter((month) => month <= currentMonth).sort();

  return {
    demo: false,
    storeName: shop.data?.nome ?? "Pole",
    sellers,
    months,
    today,
    results,
    yesterday,
    closedGps: new Set(((gps.data ?? []) as { mes: string }[]).map((row) => row.mes.slice(0, 7))),
    rules: ((rules.data ?? []) as { vale_desde: string; settings: unknown }[]).map((row) => ({
      from: row.vale_desde.slice(0, 7),
      settings: row.settings,
    })),
    economy: ((economy.data ?? []) as { vale_desde: string; settings: unknown }[]).map((row) => ({
      from: row.vale_desde.slice(0, 7),
      settings: row.settings,
    })),
    me: {
      profileId: mine.id,
      role: mine.papel,
      name: mine.nome,
      username: mine.usuario,
      seller: sellers.find((seller) => seller.id === mine.id) ?? null,
      // O chefe de equipe não corre: a carta é dele, mas a nota é a da equipe.
      chief: isChief ? { ...toSeller(mine), raceNumber: 0 } : null,
      seenCars: mine.carros_vistos ?? [],
    },
  };
}
