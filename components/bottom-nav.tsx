"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, History, House, Settings2, Target, UserRound, Users, type LucideIcon } from "lucide-react";
import { DEALERSHIP_NAME } from "@/lib/data";

type NavItem = { href: string; label: string; icon: LucideIcon };

const items: NavItem[] = [
  { href: "/", label: "Início", icon: House },
  { href: "/gp", label: "GP", icon: Flag },
  { href: "/eu", label: "Eu", icon: UserRound },
  { href: "/gestao", label: "Gestão", icon: Settings2 },
];

const desktopShortcuts: NavItem[] = [
  { href: "/pilotos", label: "Pilotos", icon: Users },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/objetivos", label: "Objetivos", icon: Target },
];

function isActive(pathname: string, href: string) {
  const startsWith = (paths: string[]) => paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (href === "/") return pathname === "/";
  if (href === "/gp") return startsWith(["/gp", "/pilotos", "/historico", "/vendedores"]);
  if (href === "/gestao") return startsWith(["/gestao", "/nova-venda", "/importar", "/regras", "/equipe"]);
  if (href === "/eu") return startsWith(["/eu", "/objetivos"]);
  return startsWith([href]);
}

function isExactSection(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/gp") return pathname === "/gp";
  if (href === "/eu") return pathname === "/eu";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Dock flutuante em cápsula: aparece só no celular e tablet estreito. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <ul className="pointer-events-auto mx-auto flex max-w-sm items-center justify-between gap-1 rounded-full border border-white/12 bg-surface-1/88 p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className={active ? "flex-1" : ""}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center justify-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white/12 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Icon
                  className={`size-5 shrink-0 ${active ? "text-kerb-red" : ""}`}
                  strokeWidth={1.75}
                />
                {active && <span>{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Barra lateral fixa: aparece no PC (`lg:`), liberando a largura da tela para grids e colunas. */
export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line/70 lg:bg-surface-1/75 lg:p-5">
      <div className="flex flex-col gap-2 pb-6">
        <Link href="/" className="race text-3xl leading-none text-ink">
          Pole<span className="text-kerb-red">.</span>
        </Link>
        <span className="w-fit rounded-full border border-line bg-night/70 px-3 py-1 text-xs font-medium text-muted">
          {DEALERSHIP_NAME}
        </span>
      </div>

      <nav aria-label="Menu principal" className="flex flex-1 flex-col gap-6">
        <ul className="flex flex-col gap-1">
          {items.map(({ href, label, icon: Icon }) => {
            const active = isExactSection(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`chamfer-sm flex h-11 items-center gap-3 px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-surface-2 text-ink shadow-[inset_3px_0_0_var(--color-kerb-red)]"
                      : "text-muted hover:bg-surface-2/60 hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`size-5 shrink-0 ${active ? "text-kerb-red" : ""}`}
                    strokeWidth={1.5}
                    strokeLinecap="square"
                  />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-1 border-t border-line/60 pt-5">
          <span className="px-3.5 pb-1 text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
            Atalhos
          </span>
          <ul className="flex flex-col gap-1">
            {desktopShortcuts.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`chamfer-sm flex h-10 items-center gap-3 px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-surface-2 text-ink shadow-[inset_3px_0_0_var(--color-kerb-red)]"
                        : "text-muted hover:bg-surface-2/60 hover:text-ink"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${active ? "text-kerb-red" : ""}`}
                      strokeWidth={1.5}
                      strokeLinecap="square"
                    />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
