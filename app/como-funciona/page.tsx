import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TierBadge } from "@/components/tier-badge";
import { getDefaultSettings } from "@/lib/card-data";
import { FICHAS, ITEMS_PER_PACK, PACK_PRICE, SLIPSTREAM_GOAL } from "@/lib/economy";
import { RARITIES, RARITY_ORDER } from "@/lib/skins";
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
        <PillarWeights defaults={getDefaultSettings()} />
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
          <li>Cada carro vendido rende {FICHAS.car} fichas. Com acessório, +{FICHAS.withAccessory}. Financiado pela loja, +{FICHAS.financed}.</li>
          <li>Toda segunda saem 3 missões novas, ajustadas à média do seu próprio ritmo. Cada missão cumprida vale +{FICHAS.mission}.</li>
          <li>
            Um pacote custa {PACK_PRICE} fichas e traz {ITEMS_PER_PACK} molduras para a sua carta.
          </li>
          <li>Chances: {RARITY_ORDER.map((rarity) => `${RARITIES[rarity].label} ${RARITIES[rarity].chance}%`).join(", ")}.</li>
          <li>Moldura repetida vira fichas: {RARITY_ORDER.map((rarity) => `${RARITIES[rarity].label} ${RARITIES[rarity].refund}`).join(", ")}.</li>
          <li>Prêmio do pódio: o 1º lugar ganha um pacote com 1 épica garantida; o 2º e o 3º, com 1 rara garantida.</li>
          <li>Vácuo: a cada {SLIPSTREAM_GOAL} pacotes abertos, você ganha um Pacote Lendário com 1 lendária garantida. É como pegar o vácuo de quem vai na frente.</li>
          <li>Todo mês tem uma edição, e ela volta todo ano com um selo novo.</li>
        </ul>
        <p className="text-muted">Em breve: carro encalhado vendido rende +10 fichas.</p>
      </Rule>

      <Rule title="Garagem">
        <p>
          Cada carro tem um objetivo de venda. Cumpriu o objetivo num GP em que você está no tier do carro, ele cai na sua
          garagem sozinho. O carro é seu para sempre, mesmo se a nota cair.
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
