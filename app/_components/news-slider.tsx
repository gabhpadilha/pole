"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CarFront, Crown, Flag, type LucideIcon, Trophy } from "lucide-react";

const ICONS = { car: CarFront, crown: Crown, flag: Flag, trophy: Trophy } satisfies Record<string, LucideIcon>;

export type NewsItem = {
  href: string;
  kicker: string;
  title: string;
  text: string;
  icon: keyof typeof ICONS;
  /** Cor da faixa do card. */
  accent: string;
};

/** Novidades do Pole, como o slider do Cancha: arrasta para o lado, com bolinhas de 44 px embaixo. */
export function NewsSlider({ items }: { items: NewsItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  function handleScroll() {
    const list = listRef.current;
    const first = list?.firstElementChild;
    if (!list || !(first instanceof HTMLElement)) return;
    const step = first.offsetWidth + 12;
    setActive(Math.min(items.length - 1, Math.round(list.scrollLeft / step)));
  }

  function handleDot(index: number) {
    const item = listRef.current?.children[index];
    if (item instanceof HTMLElement) {
      listRef.current?.scrollTo({ left: item.offsetLeft - 16, behavior: "smooth" });
    }
  }

  return (
    <section aria-label="Novidades" className="flex flex-col gap-1">
      <ul
        ref={listRef}
        onScroll={handleScroll}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0"
      >
        {items.map(({ href, kicker, title, text, icon, accent }) => {
          const Icon = ICONS[icon];
          return (
            <li key={href + title} className="w-[82%] shrink-0 snap-start lg:w-auto">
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
          );
        })}
      </ul>
      {items.length > 1 && (
        <div className="flex justify-center lg:hidden">
          {items.map((item, index) => (
            <button
              key={item.href + item.title}
              type="button"
              onClick={() => handleDot(index)}
              aria-label={`Novidade ${index + 1} de ${items.length}`}
              aria-current={index === active}
              className="flex size-11 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${index === active ? "w-5 bg-kerb-red" : "w-2 bg-line"}`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
