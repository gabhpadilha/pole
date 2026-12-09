import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireManager } from "@/lib/current-seller";
import { getSellers, isDemoMode } from "@/lib/store";
import { createClient } from "@/lib/supabase/server";
import { type TeamMember, TeamManager } from "./_components/team-manager";

export const metadata = { title: "Equipe · Pole" };

/** Equipe: o gerente cadastra os vendedores, gera senhas e desliga quem saiu. */
export default function TeamPage() {
  return (
    <div className="flex flex-col gap-4 lg:max-w-3xl">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <Suspense fallback={<div className="chamfer h-64 animate-pulse bg-surface-1" />}>
        <Team />
      </Suspense>
    </div>
  );
}

async function Team() {
  await requireManager();
  let members: TeamMember[];
  if (isDemoMode()) {
    members = getSellers().map((seller) => ({ id: seller.id, name: seller.name, number: seller.raceNumber, username: seller.id, active: true }));
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("perfis")
      .select("id, nome, numero, usuario, ativo")
      .eq("papel", "vendedor")
      .order("numero");
    if (error) throw new Error("Não deu para ler a equipe.");
    members = (data as { id: string; nome: string; numero: number | null; usuario: string; ativo: boolean }[]).map((row) => ({
      id: row.id,
      name: row.nome,
      number: row.numero ?? 0,
      username: row.usuario,
      active: row.ativo,
    }));
  }
  return <TeamManager members={members} />;
}
