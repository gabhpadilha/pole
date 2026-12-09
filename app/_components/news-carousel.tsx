"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type NewsCarouselProps = {
  label: string;
  slides: { key: string; title: string; content: ReactNode }[];
};

/**
 * Carrossel de novidades do Início (o mesmo do Cancha Club): arrasta no celular,
 * com snap, bolinhas e setas no PC. Só a faixa rola; a página não.
 */
export function NewsCarousel({ label, slides }: NewsCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  // O slide que ocupa a maior parte da faixa é o ativo.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target instanceof HTMLElement) setActive(Number(entry.target.dataset.index));
        }
      },
      { root: track, threshold: 0.6 },
    );
    for (const slide of track.children) observer.observe(slide);
    return () => observer.disconnect();
  }, []);

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + slides.length) % slides.length;
    const target = track.children[next];
    const first = track.children[0];
    if (!(target instanceof HTMLElement) || !(first instanceof HTMLElement)) return;
    track.scrollTo({ left: target.offsetLeft - first.offsetLeft, behavior: "smooth" });
  }

  return (
    <section aria-roledescription="carrossel" aria-label={label} className="flex flex-col gap-2">
      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, index) => (
          <li
            key={slide.key}
            data-index={index}
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${slides.length}: ${slide.title}`}
            className="flex w-full shrink-0 snap-center"
          >
            {slide.content}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-center gap-3 lg:justify-between">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          aria-label="Novidade anterior"
          className="hidden size-11 items-center justify-center rounded-full bg-surface-1 text-muted transition-colors hover:text-ink lg:flex"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <div className="flex items-center">
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Ver ${slide.title}`}
              aria-current={index === active}
              className="flex h-11 min-w-5 items-center justify-center px-1"
            >
              <span
                className={`h-1.5 -skew-x-12 transition-[width,background-color] ${
                  index === active ? "w-6 bg-kerb-red" : "w-2 bg-line"
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          aria-label="Próxima novidade"
          className="hidden size-11 items-center justify-center rounded-full bg-surface-1 text-muted transition-colors hover:text-ink lg:flex"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}
