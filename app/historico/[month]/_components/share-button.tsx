"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

/** Compartilha o link do pódio. Baixar o pôster como imagem vem depois. */
export function ShareButton({ title }: { title: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setIsCopied(true);
      }
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="flex h-11 w-full -skew-x-10 items-center justify-center rounded-sm bg-kerb-red font-semibold text-on-red"
    >
      <span className="flex skew-x-10 items-center gap-2">
        <Share2 className="size-5" strokeWidth={1.5} aria-hidden />
        {isCopied ? "Link copiado" : "Compartilhar o pódio"}
      </span>
    </button>
  );
}
