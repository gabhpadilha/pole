"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { savePhoto } from "@/app/eu/_actions/photo";
import { segmentPhoto } from "@/app/eu/_actions/segment-photo";
import { FramedCard } from "@/components/profile/framed-card";
import { SellerCard } from "@/components/seller-card";
import { NoPersonFoundError, prepareCardPhoto } from "@/lib/photo/cutout";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";
import type { Seller } from "@/lib/types";

type PhotoPickerProps = {
  seller: Seller;
  /** Para a prévia mostrar a carta de verdade (nota, tier, carro ativo). */
  numbers: SellerNumbers[];
  defaults: ScoreSettings;
};

type Draft = { cutout: Blob; url: string };

function base64ToBlob(base64: string, type: string): Blob {
  return new Blob([Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))], { type });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Falha ao ler a imagem."));
    reader.readAsDataURL(blob);
  });
}

/** Recorte pelo servidor: a máscara e, quando o Space melhorou a foto, a foto melhorada. */
async function maskFromServer(photo: Blob): Promise<{ mask: Blob; photo?: Blob }> {
  const formData = new FormData();
  formData.set("photo", new File([photo], "photo.jpg", { type: photo.type || "image/jpeg" }));
  const result = await segmentPhoto(formData);
  if (!result.ok) throw new Error(result.message);
  return {
    mask: base64ToBlob(result.maskBase64, "image/png"),
    photo: result.photoBase64 ? base64ToBlob(result.photoBase64, "image/jpeg") : undefined,
  };
}

/**
 * Trocar a foto da carta, no padrão do Cancha Club: o servidor tira o fundo (Space do
 * Hugging Face, remove.bg ou MODNet) e, sem rede, o aparelho (MediaPipe). Prévia dentro da
 * carta só com a foto sem fundo; não existe a opção de usar a original.
 */
export function PhotoPicker({ seller, numbers, defaults }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const hasPhoto = Boolean(seller.photoUrl);
  const isBusy = isProcessing || isSaving;

  // Libera a URL temporária da prévia.
  useEffect(() => {
    return () => {
      if (draft) URL.revokeObjectURL(draft.url);
    };
  }, [draft]);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    setIsProcessing(true);
    try {
      const { cutout } = await prepareCardPhoto(file, maskFromServer);
      setDraft({ cutout, url: URL.createObjectURL(cutout) });
    } catch (error) {
      console.error("Falha ao preparar a foto", error);
      setNotice({
        kind: "error",
        text:
          error instanceof NoPersonFoundError
            ? "Não achamos ninguém na foto. Use uma do rosto e do peito, de frente."
            : "Não deu para tirar o fundo agora. Confira a conexão e tente de novo.",
      });
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleUse() {
    if (!draft) return;
    setIsSaving(true);
    try {
      const saved = await savePhoto(await blobToDataUrl(draft.cutout));
      if (saved.ok) {
        setDraft(null);
        setNotice({ kind: "ok", text: "Foto salva! Ela já aparece na sua carta." });
      } else {
        setNotice({ kind: "error", text: saved.message });
      }
    } catch (error) {
      console.error("Falha ao salvar a foto", error);
      setNotice({ kind: "error", text: "Não deu para salvar a foto. Confira a conexão e tente de novo." });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemove() {
    setIsSaving(true);
    const saved = await savePhoto(null);
    setIsSaving(false);
    setNotice(saved.ok ? null : { kind: "error", text: saved.message });
  }

  return (
    <div className="flex flex-col gap-3">
      {draft ? (
        <>
          <p className="text-sm text-muted">Assim a foto vai ficar na sua carta:</p>
          <div className="mx-auto w-full max-w-52">
            <FramedCard seller={{ ...seller, photoUrl: draft.url }} numbers={numbers} defaults={defaults}>
              <SellerCard seller={{ ...seller, photoUrl: draft.url }} numbers={numbers} defaults={defaults} />
            </FramedCard>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setDraft(null)}
              className="flex h-11 flex-1 items-center justify-center rounded-full border border-white/12 bg-surface-1 px-4 font-semibold text-ink disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleUse}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-kerb-red px-4 font-semibold text-on-red shadow-[0_6px_20px_rgba(232,32,42,0.3)] disabled:opacity-60"
            >
              {isSaving && <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />}
              {isSaving ? "Salvando…" : "Usar foto"}
            </button>
          </div>
        </>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-kerb-red px-4 font-semibold text-on-red shadow-[0_6px_20px_rgba(232,32,42,0.3)] disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />
                Tirando o fundo…
              </>
            ) : (
              <>
                <Camera className="size-4" strokeWidth={1.75} aria-hidden />
                {hasPhoto ? "Trocar foto" : "Colocar foto"}
              </>
            )}
          </button>
          {hasPhoto && (
            <button
              type="button"
              disabled={isBusy}
              onClick={handleRemove}
              aria-label="Tirar a foto"
              className="flex size-11 items-center justify-center rounded-full border border-white/12 bg-surface-1 text-muted hover:text-ink disabled:opacity-50"
            >
              <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          )}
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleChange} tabIndex={-1} />

      {isProcessing && <p role="status" className="text-sm text-muted">Pode levar alguns segundos.</p>}
      {notice && (
        <p role="alert" className={`text-sm ${notice.kind === "error" ? "text-danger" : "text-gain"}`}>
          {notice.text}
        </p>
      )}
    </div>
  );
}
