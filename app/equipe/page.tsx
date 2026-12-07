import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { DRIVER_COLORS } from "@/components/livery";
import { sellers } from "@/lib/data";
import { TeamList } from "./_components/team-list";

export const metadata = { title: "Equipe · Pole" };

/** Equipe: o gestor vê os vendedores no grid e atribui a cor de cada piloto. */
export default function TeamPage() {
  return (
    <div className="flex flex-col gap-4 lg:max-w-3xl">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <header className="-mt-3 flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Equipe</h1>
        <p className="text-base text-muted">
          {sellers.length} vendedores no grid · {DRIVER_COLORS.length} cores de piloto disponíveis.
        </p>
      </header>

      <button
        type="button"
        disabled
        className="flex h-11 -skew-x-10 items-center justify-center rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-50"
      >
        <span className="flex skew-x-10 items-center gap-2">
          <Plus className="size-5" strokeWidth={1.5} aria-hidden />
          Cadastrar vendedor
        </span>
      </button>
      <p className="-mt-2 text-sm text-muted">
        A cor de cada piloto já pode ser trocada abaixo (fica salva no aparelho no protótipo). Novo cadastro entra com o banco de dados.
      </p>

      <TeamList sellers={sellers} />
    </div>
  );
}
