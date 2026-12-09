import "server-only";
import { getCardMonth, getCardPosition } from "./card-data";
import {
  EMPTY_ECONOMY,
  type EconomyState,
  type Mission,
  type MissionSettings,
  MISSIONS_OFF,
  type Pack,
  type RevealItem,
  WELCOME_PACK,
  isMissionKind,
  makeMission,
  parseMissionSettings,
  pick,
  gpPrize,
  gpPrizePack,
  salesFichas,
} from "./economy";
import { monthName, isoDay } from "./format";
import { getFrame } from "./skins";
import { eventCarForFrame, eventCarFrame } from "./event-cars";
import { type Me, economyRulesFor, getMonths, getResults, getSellers, getToday, isDemoMode, isGpClosed } from "./store";
import { managerEarnedFichas, managerPendingFichas } from "./team";
import { createClient } from "./supabase/server";
import type { Rarity } from "./skins";

/** Um pacote de presente lacrado: `id` é o do banco (ou o do pacote, no modo demonstração). */
export type Gift = { id: string; pack: Pack; origin: string };

export type BoxData = {
  state: EconomyState;
  balance: number;
  salesFichas: number;
  missionFichas: number;
  /** Fichas dadas à mão (ajuste), como no acesso de teste. */
  bonusFichas?: number;
  /** Só do chefe de equipe: as fichas que a equipe rendeu (por carro e os bônus dos GPs). */
  teamFichas?: number;
  /** As fichas do GP aberto: entram quando o gerente encerrar o GP. */
  pendingFichas: number;
  missions: Mission[];
  gifts: Gift[];
};

/** Fichas das vendas de um GP, com a regra que valia nele. */
function monthSalesFichas(sellerId: string, month: string): number {
  return salesFichas(getResults(month).get(sellerId), economyRulesFor(month).sales);
}

/**
 * Fichas das vendas dos GPs encerrados (fichas não vencem). As do GP aberto só entram quando o
 * gerente encerra, com as vendas conferidas (decisão do dono em 2026-12-10).
 */
function totalSalesFichas(sellerId: string): number {
  return getMonths().filter(isGpClosed).reduce((sum, month) => sum + monthSalesFichas(sellerId, month), 0);
}

/** As fichas das vendas do GP aberto, que entram quando ele for encerrado. */
function pendingSalesFichas(sellerId: string): number {
  return getMonths().filter((month) => !isGpClosed(month)).reduce((sum, month) => sum + monthSalesFichas(sellerId, month), 0);
}

/** Segunda-feira da semana de "hoje". */
function weekStart(today: Date): Date {
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return monday;
}

/**
 * Modo demonstração: uma loja em que o gerente ligou três missões. O progresso é a parte
 * do mês que já correu nesta semana.
 */
export const DEMO_MISSION_SETTINGS: MissionSettings = {
  enabled: true,
  rules: [
    { kind: "cars", target: 4, fichas: 20 },
    { kind: "withAccessory", target: 2, fichas: 20 },
    { kind: "accessories", target: 3000, fichas: 30 },
  ],
};

function demoMissions(sellerId: string, settings: MissionSettings): Mission[] {
  if (!settings.enabled) return [];
  const today = getToday();
  const monday = weekStart(today);
  const weekId = isoDay(monday);
  const current = getResults(getMonths().at(-1) ?? "").get(sellerId);
  const daysThisWeek = Math.min(today.getDate(), Math.round((today.getTime() - monday.getTime()) / 86_400_000) + 1);
  const weekShare = daysThisWeek / today.getDate();
  return settings.rules.map((rule) =>
    makeMission(`${weekId}-${rule.kind}`, rule.kind, rule.target, Math.floor((current ? pick(current, rule.kind) : 0) * weekShare), rule.fichas),
  );
}

function shortMonth(month: string): string {
  return monthName(month).slice(0, 3).toLowerCase();
}

function demoBox(sellerId: string): BoxData {
  const missions = demoMissions(sellerId, DEMO_MISSION_SETTINGS);
  const sales = totalSalesFichas(sellerId);
  const missionFichas = missions.filter((mission) => mission.done).reduce((sum, mission) => sum + mission.fichas, 0);
  const cardMonth = getCardMonth();
  const position = cardMonth ? getCardPosition(sellerId, cardMonth) : 0;
  const cars = cardMonth ? (getResults(cardMonth).get(sellerId)?.cars ?? 0) : 0;
  const rarity = cardMonth ? gpPrize(position, getSellers().length, cars, economyRulesFor(cardMonth).prizes) : undefined;
  const podium = cardMonth && rarity ? gpPrizePack(cardMonth, position, rarity) : undefined;
  return {
    state: EMPTY_ECONOMY,
    balance: sales + missionFichas,
    salesFichas: sales,
    missionFichas,
    pendingFichas: pendingSalesFichas(sellerId),
    missions,
    gifts: [
      { id: WELCOME_PACK.id, pack: WELCOME_PACK, origin: "Presente de boas-vindas" },
      ...(podium && cardMonth ? [{ id: podium.id, pack: podium, origin: `${podium.description} · ${shortMonth(cardMonth)}` }] : []),
    ],
  };
}

type GiftRow = { id: string; tipo: string; raridade: Rarity; ref: string; posicao: number | null };

/** Coleção, fichas gastas e devolvidas do piloto logado. */
async function loadState(me: Me): Promise<EconomyState & { bonus: number }> {
  const supabase = await createClient();
  const [collection, moves] = await Promise.all([
    supabase.from("colecao").select("carta_id, quantidade"),
    supabase.from("fichas_movimentos").select("delta, motivo"),
  ]);
  if (collection.error || moves.error) throw new Error("Não deu para ler a coleção.");
  let spent = 0;
  let refunds = 0;
  let bonus = 0;
  for (const move of moves.data as { delta: number; motivo: string }[]) {
    if (move.motivo === "ajuste") bonus += move.delta;
    else if (move.motivo === "equipe") continue;
    else if (move.delta < 0) spent -= move.delta;
    else refunds += move.delta;
  }
  return {
    spent,
    refunds,
    bonus,
    collection: Object.fromEntries((collection.data as { carta_id: string; quantidade: number }[]).map((row) => [row.carta_id, row.quantidade])),
    opened: [],
    equipped: (me.seller ?? me.chief)?.equipped ?? null,
  };
}

/** Coleção do piloto logado (garagem). No modo demonstração, só o par padrão. */
export async function loadCollection(me: Me): Promise<EconomyState> {
  if (isDemoMode()) return EMPTY_ECONOMY;
  return loadState(me);
}

/** Tudo o que o Box mostra para o piloto logado. */
type MissionRow = { tipo: string; alvo: number; progresso: number; semana: string; fichas: number };

function toMissions(rows: MissionRow[]): Mission[] {
  return rows
    .filter((row) => isMissionKind(row.tipo))
    .map((row) => makeMission(`${row.semana}-${row.tipo}`, row.tipo as Mission["kind"], row.alvo, row.progresso, row.fichas));
}

/** Só as missões da semana do piloto logado (o Início mostra no card "Minha carta"). */
export async function loadMissions(me: Me): Promise<Mission[]> {
  const sellerId = me.seller?.id ?? me.profileId;
  if (isDemoMode()) return demoMissions(sellerId, DEMO_MISSION_SETTINGS);
  const { data, error } = await (await createClient()).rpc("minhas_missoes");
  if (error) throw new Error("Não deu para ler as missões.");
  return toMissions(data as MissionRow[]);
}

/** As missões que o gerente configurou para a loja (tela de Regras). */
export async function loadMissionSettings(): Promise<MissionSettings> {
  if (isDemoMode()) return DEMO_MISSION_SETTINGS;
  const { data, error } = await (await createClient()).from("config_missoes").select("ligadas, itens").maybeSingle();
  if (error) throw new Error("Não deu para ler as missões.");
  return data ? parseMissionSettings(data.ligadas, data.itens) : MISSIONS_OFF;
}

export async function loadBox(me: Me): Promise<BoxData> {
  const sellerId = me.seller?.id ?? me.profileId;
  if (!me.seller && me.chief) return loadChiefBox(me);
  if (isDemoMode()) return demoBox(sellerId);

  const supabase = await createClient();
  const [state, balance, missions, gifts] = await Promise.all([
    loadState(me),
    supabase.rpc("meu_saldo"),
    supabase.rpc("minhas_missoes"),
    supabase.from("presentes").select("id, tipo, raridade, ref, posicao").is("aberto_em", null).order("criado_em"),
  ]);
  if (balance.error || missions.error || gifts.error) throw new Error("Não deu para ler as fichas.");

  const sales = totalSalesFichas(sellerId);
  const total = Number(balance.data ?? 0);
  return {
    state,
    balance: total,
    salesFichas: sales,
    missionFichas: Math.max(0, total - sales - state.refunds - state.bonus + state.spent),
    pendingFichas: pendingSalesFichas(sellerId),
    bonusFichas: state.bonus,
    missions: toMissions(missions.data as MissionRow[]),
    gifts: (gifts.data as GiftRow[]).map((row) => {
      if (row.tipo === "podio") {
        const pack = gpPrizePack(row.ref, row.posicao ?? 0, row.raridade);
        return { id: row.id, pack, origin: `${pack.description} · ${shortMonth(row.ref)}` };
      }
      return { id: row.id, pack: WELCOME_PACK, origin: "Presente de boas-vindas" };
    }),
  };
}

/** O Box do chefe de equipe: sem missões; as fichas vêm da equipe (2 por carro e os bônus dos GPs). */
async function loadChiefBox(me: Me): Promise<BoxData> {
  if (isDemoMode()) {
    const team = managerEarnedFichas();
    return {
      state: EMPTY_ECONOMY,
      balance: team,
      salesFichas: 0,
      missionFichas: 0,
      teamFichas: team,
      pendingFichas: managerPendingFichas(),
      missions: [],
      gifts: [{ id: WELCOME_PACK.id, pack: WELCOME_PACK, origin: "Presente de boas-vindas" }],
    };
  }
  const supabase = await createClient();
  const [state, balance, gifts] = await Promise.all([
    loadState(me),
    supabase.rpc("meu_saldo"),
    supabase.from("presentes").select("id, tipo, raridade, ref, posicao").is("aberto_em", null).order("criado_em"),
  ]);
  if (balance.error || gifts.error) throw new Error("Não deu para ler as fichas.");
  const total = Number(balance.data ?? 0);
  return {
    state,
    balance: total,
    salesFichas: 0,
    missionFichas: 0,
    bonusFichas: state.bonus,
    teamFichas: Math.max(0, total - state.refunds - state.bonus + state.spent),
    pendingFichas: managerPendingFichas(),
    missions: [],
    gifts: (gifts.data as GiftRow[]).map((row) => ({ id: row.id, pack: WELCOME_PACK, origin: "Presente de boas-vindas" })),
  };
}

/** O que o banco devolve ao abrir um pacote, pronto para a cena de abertura. */
export function toReveal(row: { carta_id: string; repetida: boolean; devolvido: number }): RevealItem | undefined {
  const car = eventCarForFrame(row.carta_id);
  const frame = car ? eventCarFrame(car) : getFrame(row.carta_id);
  if (!frame) return undefined;
  return { frame, duplicate: row.repetida, refund: row.devolvido };
}
