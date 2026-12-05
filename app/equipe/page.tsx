import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { liveryClass } from "@/components/livery";
import { sellers } from "@/lib/data";

export const metadata = { title: "Equipe · Pole" };

/** Esqueleto da equipe: no app de verdade, o gerente cadastra e edita daqui. */
export default function TeamPage() {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/gestao" className="-ml-1 flex h-11 w-fit items-center gap-1 text-sm font-medium text-muted">
        <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
        Voltar à gestão
      </Link>
      <header className="-mt-3 flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Equipe</h1>
        <p className="text-base text-muted">{sellers.length} vendedores no grid.</p>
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
        Cadastro, edição e desativação entram quando o Pole tiver banco de dados. No protótipo, a equipe é fixa.
      </p>

      <ul className="flex flex-col gap-1.5">
        {sellers.map((seller) => (
          <li key={seller.id}>
            <Link href={`/vendedores/${seller.id}`} className="chamfer-sm flex h-14 items-center gap-3 bg-surface-1 px-3">
              <span className={`race flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm ${liveryClass(seller.livery)}`}>
                <span className="skew-x-10">{seller.raceNumber}</span>
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">{seller.name}</span>
              <span className="text-sm text-muted">Editar</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
