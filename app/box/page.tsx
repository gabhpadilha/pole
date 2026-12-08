import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { CARD_MONTH, getAllMonthsNumbers, getCardPosition, getDefaultSettings } from "@/lib/card-data";
import { getMe } from "@/lib/current-seller";
import { CURRENT_MONTH, getResults } from "@/lib/data";
import { WELCOME_PACK, editionPack, podiumPack, salesFichas, weeklyMissions } from "@/lib/economy";
import { monthName, shortDate } from "@/lib/format";
import { editionEndsOn, editionFor, editionFrames } from "@/lib/skins";
import { BoxView } from "./_components/box-view";

export const metadata = { title: "Box · Pole" };

export default function BoxPage() {
  return (
    <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
      <MyBox />
    </Suspense>
  );
}

async function MyBox() {
  const me = await getMe();
  if (!me) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="race text-3xl leading-tight">Box</h1>
        <Link href="/eu" className="chamfer flex items-center gap-3 bg-surface-1 p-4">
          <UserRound className="size-6 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          <span className="flex flex-1 flex-col">
            <span className="font-semibold">Quem é você?</span>
            <span className="text-sm text-muted">Escolha o seu nome para ver as suas fichas e abrir pacotes.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    );
  }

  const { edition, year } = editionFor(CURRENT_MONTH);
  const podium = podiumPack(CARD_MONTH, getCardPosition(me.id, CARD_MONTH));
  return (
    <BoxView
      sellerId={me.id}
      owner={{ seller: me, numbers: getAllMonthsNumbers(me.id), defaults: getDefaultSettings() }}
      salesFichas={salesFichas(getResults(CURRENT_MONTH).get(me.id))}
      missions={weeklyMissions(me.id)}
      giftPacks={[
        { pack: WELCOME_PACK, origin: "Presente de boas-vindas" },
        ...(podium ? [{ pack: podium, origin: `${podium.name} · ${monthName(CARD_MONTH).slice(0, 3).toLowerCase()}` }] : []),
      ]}
      edition={{
        name: edition.name,
        endsLabel: shortDate(editionEndsOn(CURRENT_MONTH)),
        frames: editionFrames(edition, year),
        pack: editionPack(CURRENT_MONTH),
      }}
    />
  );
}
