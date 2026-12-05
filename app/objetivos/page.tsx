import { Suspense } from "react";
import { getCardHistory, getDefaultSettings } from "@/lib/card-data";
import { sellers } from "@/lib/data";
import { ObjectivesBoard } from "./_components/objectives-board";

export const metadata = { title: "Objetivos · Pole" };

export default function ObjectivesPage() {
  const histories = Object.fromEntries(sellers.map((seller) => [seller.id, getCardHistory(seller.id)]));
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Objetivos</h1>
        <p className="text-base text-muted">
          Cada carro sai de um objetivo. No GP em que você tem o tier do carro e já cumpriu o objetivo, ele cai na sua
          garagem sozinho.
        </p>
      </header>
      <Suspense fallback={<div className="chamfer h-96 animate-pulse bg-surface-1" />}>
        <ObjectivesBoard sellers={sellers} histories={histories} defaults={getDefaultSettings()} />
      </Suspense>
    </div>
  );
}
