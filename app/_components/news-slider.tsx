import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type NewsItem = {
  href: string;
  kicker: string;
  title: string;
  text: string;
  icon: LucideIcon;
  /** Cor da faixa do card. */
  accent: string;
};

/** Novidades do Pole, como o slider do Cancha: arrasta para o lado. */
export function NewsSlider({ items }: { items: NewsItem[] }) {
  return (
    <ul
      aria-label="Novidades"
      className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {items.map(({ href, kicker, title, text, icon: Icon, accent }) => (
        <li key={href + title} className="w-[82%] shrink-0 snap-start">
          <Link href={href} className="chamfer relative flex h-full flex-col gap-1.5 overflow-hidden bg-surface-1 p-4 pt-5">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: accent }} />
            <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted uppercase">
              <Icon className="size-4" strokeWidth={1.5} style={{ color: accent }} aria-hidden />
              {kicker}
            </span>
            <span className="race text-xl leading-tight">{title}</span>
            <span className="text-sm text-muted">{text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
