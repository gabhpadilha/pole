"use client";

import { type ReactNode, useState } from "react";

type Section = { key: string; label: string; content: ReactNode };

/**
 * Troca de partes da aba Estatísticas (Resumo | Vendas | Histórico), como no
 * atleta do Cancha. Todas ficam montadas e só uma aparece.
 */
export function SectionSwitch({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0]?.key);

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Partes das estatísticas" className="flex gap-0.5 self-start rounded-full bg-surface-1 p-1">
        {sections.map((section) => (
          <button
            key={section.key}
            type="button"
            role="tab"
            id={`stats-tab-${section.key}`}
            aria-selected={active === section.key}
            aria-controls={`stats-panel-${section.key}`}
            onClick={() => setActive(section.key)}
            className={`h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
              active === section.key ? "bg-kerb-red text-on-red" : "text-muted"
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>
      {sections.map((section) => (
        <div
          key={section.key}
          role="tabpanel"
          id={`stats-panel-${section.key}`}
          aria-labelledby={`stats-tab-${section.key}`}
          hidden={active !== section.key}
          className="flex flex-col gap-6"
        >
          {section.content}
        </div>
      ))}
    </div>
  );
}
