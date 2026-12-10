import { Suspense } from "react";
import Link from "next/link";
import { requireManager } from "@/lib/current-seller";
import { ChevronRight, CirclePlus, Flag, ListChecks, SlidersHorizontal, Upload, Users, type LucideIcon } from "lucide-react";

export const metadata = { title: "Gestão · Pole" };

type Item = { href: string; title: string; text: string; icon: LucideIcon };

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "Vendas",
    items: [
      { href: "/nova-venda", title: "Nova venda", text: "Lance cada venda: carro, estoque, acessórios, F&I e troca.", icon: CirclePlus },
      { href: "/vendas", title: "Histórico de vendas", text: "Ache, corrija ou apague o que foi lançado, por mês e vendedor.", icon: ListChecks },
      { href: "/importar", title: "Importar planilha", text: "Para quem preferir: suba a planilha do sistema da loja.", icon: Upload },
    ],
  },
  {
    title: "Fim do mês",
    items: [{ href: "/gestao/encerrar", title: "Encerrar o GP", text: "Feche o mês que passou e revele o pódio para a equipe.", icon: Flag }],
  },
  {
    title: "A loja",
    items: [
      { href: "/regras", title: "Regras da nota", text: "Metas, recordes, pesos, fichas, prêmios e missões.", icon: SlidersHorizontal },
      { href: "/equipe", title: "Equipe", text: "Cadastre vendedores, gere senhas e desligue quem saiu.", icon: Users },
    ],
  },
];

/** Tudo o que é só do gerente, num lugar. */
export default function ManagementPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted">Só para o gerente</p>
        <h1 className="race text-3xl leading-tight">Gestão</h1>
      </header>
      <Suspense>
        <ManagerOnly />
      </Suspense>
      {SECTIONS.map((section) => (
        <section key={section.title} aria-label={section.title} className="flex flex-col gap-2">
          <h2 className="px-1 text-sm font-semibold text-muted">{section.title}</h2>
          <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-3">
            {section.items.map(({ href, title, text, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="chamfer flex items-center gap-3 bg-surface-1 p-4">
                  <Icon className="size-6 shrink-0 text-kerb-red" strokeWidth={1.5} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-muted">{text}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Quem não é gerente volta para o Início. */
async function ManagerOnly() {
  await requireManager();
  return null;
}
