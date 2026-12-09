import { type ReactNode, Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TierBadge } from "@/components/tier-badge";
import { getDefaultSettings } from "@/lib/card-data";
import { economyRulesFor, getCurrentMonth, loadStore } from "@/lib/store";
import { type GpPrize, PACK_NAMES, PACK_PRICES } from "@/lib/economy";
import { RARITY_ORDER } from "@/lib/skins";
import { MANAGER_FICHAS } from "@/lib/team-fichas";
import { TIERS } from "@/lib/garage";
import { PillarWeights } from "./_components/pillar-weights";

export const metadata = { title: "Como funciona · Pole" };

/** Todas as regras num lugar só, para as telas não precisarem explicar nada. */
export default function HowItWorksPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-1">
        <Link href="/eu" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
          <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
          Eu
        </Link>
        <h1 className="race text-3xl leading-tight">Como funciona</h1>
      </div>

      <Rule title="Cada mês é um GP">
        <p>
          O GP começa no dia 1º e termina no último dia do mês. Quem tiver a maior nota do mês vence. O gerente encerra o
          GP e revela o pódio na reunião.
        </p>
      </Rule>

      <Rule title="A nota do mês">
        <p>Cada venda conta. Bater a meta da loja vale 70; chegar no recorde da loja vale 100.</p>
        <p>A nota junta três coisas, cada uma com o seu peso:</p>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-sm bg-surface-2" />}>
          <StoreWeights />
        </Suspense>
        <p className="text-muted">
          Acessórios somam o valor vendido, quantos carros saíram com acessório e o valor por carro. F&I é quantos carros
          saíram financiados pela loja.
        </p>
      </Rule>

      <Rule title="A carta">
        <p>
          O número grande da carta é a sua nota geral: a média das notas do mês de todos os GPs que você correu. Ela não
          zera na virada do mês.
        </p>
      </Rule>

      <Rule title="Tiers">
        <ul className="flex flex-col gap-2">
          {TIERS.map((tier) => (
            <li key={tier.id} className="flex items-center gap-3">
              <TierBadge tier={tier} />
              <span>{tier.minScore > 0 ? `nota ${tier.minScore} num GP` : "todo mundo começa aqui"}</span>
            </li>
          ))}
        </ul>
        <p>Chegou num tier uma vez, ele fica aberto para sempre.</p>
      </Rule>

      <Rule title="Fichas e pacotes">
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <Suspense fallback={<li className="h-6 animate-pulse rounded-sm bg-surface-2" />}>
            <StoreSalesFichas />
          </Suspense>
          <li>Se o gerente ligar as missões da semana, elas aparecem no Início toda segunda. O gerente escolhe os desafios, a meta e quantas fichas cada um paga.</li>
          <li>As fichas das vendas entram quando o gerente encerra o GP, com as vendas conferidas. As das missões entram na hora.</li>
          <li>Fichas não vencem: as de um GP passam para o próximo.</li>
          <li>
            Tem um pacote para cada raridade: {RARITY_ORDER.map((rarity) => `${PACK_NAMES[rarity]} ${PACK_PRICES[rarity]}`).join(", ")} fichas.
            Cada um traz 1 carro daquela raridade, com a carta, e sempre um que você ainda não tem.
          </li>
          <li>Com todos os carros de uma raridade na garagem, o pacote dela fica completo.</li>
          <li>Todo mês um evento põe carros novos nos pacotes, e os antigos continuam lá.</li>
          <li>Pacote de boas-vindas: 1 carro raro de presente.</li>
          <Suspense fallback={<li className="h-6 animate-pulse rounded-sm bg-surface-2" />}>
            <StorePrizes />
          </Suspense>
        </ul>
        <p className="text-muted">Em breve: carro encalhado vendido rende +10 fichas.</p>
      </Rule>

      <Rule title="Chefe de equipe">
        <p>
          O gerente não corre: ele é o chefe de equipe. Tem carta, carro, Box e Garagem como os pilotos, e a nota da carta
          dele é a da loja: o total de carros e de acessórios contra a soma das metas dos vendedores, e o recorde é o
          melhor mês da loja. Os percentuais (F&I e acessório) usam a meta de sempre.
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li>Cada carro que a loja vende rende {MANAGER_FICHAS.perCar} fichas para ele, que entram quando o GP encerra.</li>
          <li>
            Quando o GP encerra: +{MANAGER_FICHAS.perSellerOnGoal} por vendedor que bateu a meta de carros, +
            {MANAGER_FICHAS.teamGoal} se a loja somou a meta de todos e +{MANAGER_FICHAS.storeRecord} se alguém quebrou um
            recorde da loja.
          </li>
        </ul>
      </Rule>

      <Rule title="Garagem">
        <p>
          A garagem guarda os carros que você tirou nos pacotes, mais o hatch de largada que todo piloto ganha. Toque num carro
          para ver a carta dele e ativar: o carro vai para a pista e a carta dele vira a sua.
        </p>
      </Rule>
    </div>
  );
}

function Rule({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-base leading-relaxed">
      <h2 className="race text-xl">{title}</h2>
      {children}
    </section>
  );
}

/** Os pesos que valem hoje na loja. */
/** As fichas de cada venda que valem na loja (o gerente muda em Regras). */
async function StoreSalesFichas() {
  await loadStore();
  const { sales } = economyRulesFor(getCurrentMonth());
  return (
    <li>
      Cada carro vendido rende {sales.car} fichas. Com acessório, +{sales.withAccessory}. Financiado pela loja, +{sales.financed}.
    </li>
  );
}

const prizeText = (prize: GpPrize) => (prize === "nenhum" ? "nada" : `um Pacote ${PACK_NAMES[prize]}`);

/** Os prêmios do GP que valem na loja (o gerente muda em Regras). */
async function StorePrizes() {
  await loadStore();
  const { prizes } = economyRulesFor(getCurrentMonth());
  return (
    <li>
      Prêmios do GP: o 1º lugar ganha {prizeText(prizes.first)}; o 2º e o 3º, {prizeText(prizes.podium)}; do 4º até a metade
      da classificação, {prizeText(prizes.upper)}; e da metade para baixo, {prizeText(prizes.lower)}.
      {prizes.minCars > 0 &&
        ` Para ganhar, precisa ter vendido pelo menos ${prizes.minCars} ${prizes.minCars === 1 ? "carro" : "carros"} no GP.`}{" "}
      Se você já tiver todos daquela raridade, o prêmio vira metade do preço do pacote em fichas. O gerente define os prêmios.
    </li>
  );
}

async function StoreWeights() {
  await loadStore();
  return <PillarWeights defaults={getDefaultSettings()} />;
}
