"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Sparkles, Trash2 } from "lucide-react";
import { useLocalValue, writeLocalValue } from "@/hooks/use-local-value";
import { photoKey } from "@/lib/storage-keys";

/** Altura máxima da foto guardada: o bastante para a carta, leve para o aparelho. */
const MAX_HEIGHT = 900;
/** Altura máxima enviada para o remove.bg, para o upload no celular ser rápido. */
const MAX_UPLOAD_HEIGHT = 1200;

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Imagem ilegível"));
    };
    image.src = url;
  });
}

async function resizeToDataUrl(blob: Blob, transparent: boolean): Promise<string> {
  const image = await loadImage(blob);
  const scale = Math.min(1, MAX_HEIGHT / image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (!transparent) return canvas.toDataURL("image/jpeg", 0.85);
  // WebP mantém transparência com arquivo bem menor que PNG para caber no localStorage.
  const webp = canvas.toDataURL("image/webp", 0.9);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/png");
}

async function resizeForUpload(file: File): Promise<Blob> {
  const image = await loadImage(file);
  const scale = Math.min(1, MAX_UPLOAD_HEIGHT / image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao preparar imagem"))), "image/jpeg", 0.9);
  });
}

type RemoveBgResult = { ok: true; blob: Blob } | { ok: false; message: string };

async function requestCutout(blob: Blob): Promise<RemoveBgResult> {
  const form = new FormData();
  form.append("image", blob, "photo.jpg");
  const response = await fetch("/api/remove-bg", { method: "POST", body: form });
  if (response.ok) return { ok: true, blob: await response.blob() };
  try {
    const data = (await response.json()) as { error?: string };
    return { ok: false, message: data.error ?? "Não deu para remover o fundo." };
  } catch {
    return { ok: false, message: "Não deu para remover o fundo." };
  }
}

/** Trocar a foto da carta com recorte automático de fundo via remove.bg. */
export function PhotoPicker({ sellerId }: { sellerId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const photo = useLocalValue(photoKey(sellerId));
  const [autoCutout, setAutoCutout] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsWorking(true);
    setNotice(null);

    try {
      if (autoCutout) {
        const prepared = await resizeForUpload(file);
        const cutout = await requestCutout(prepared);
        if (cutout.ok) {
          const dataUrl = await resizeToDataUrl(cutout.blob, true);
          const saved = writeLocalValue(photoKey(sellerId), dataUrl);
          if (!saved) setNotice({ kind: "error", text: "Não deu para salvar a foto no aparelho." });
          return;
        }
        // Fallback: salva a foto original redimensionada e avisa o motivo do recorte não ter rodado.
        const fallbackUrl = await resizeToDataUrl(file, file.type === "image/png" || file.type === "image/webp");
        const saved = writeLocalValue(photoKey(sellerId), fallbackUrl);
        setNotice({
          kind: saved ? "info" : "error",
          text: saved ? `Foto salva sem recorte: ${cutout.message}` : "Não deu para salvar essa foto.",
        });
        return;
      }

      const keepAlpha = file.type === "image/png" || file.type === "image/webp";
      const saved = writeLocalValue(photoKey(sellerId), await resizeToDataUrl(file, keepAlpha));
      if (!saved) setNotice({ kind: "error", text: "Não deu para salvar essa foto." });
    } catch (error) {
      console.error(error);
      setNotice({
        kind: "error",
        text: "Não deu para usar essa foto. Tente outra, de preferência tirada com o celular em pé.",
      });
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={isWorking}
          onClick={() => inputRef.current?.click()}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-kerb-red px-4 font-semibold text-on-red shadow-[0_6px_20px_rgba(232,32,42,0.3)] disabled:opacity-60"
        >
          {isWorking ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />
              {autoCutout ? "Removendo fundo…" : "Salvando foto…"}
            </>
          ) : (
            <>
              <Camera className="size-4" strokeWidth={1.75} aria-hidden />
              {photo ? "Trocar foto" : "Colocar foto"}
            </>
          )}
        </button>
        {photo && (
          <button
            type="button"
            disabled={isWorking}
            onClick={() => {
              writeLocalValue(photoKey(sellerId), null);
              setNotice(null);
            }}
            aria-label="Tirar a foto"
            className="flex size-11 items-center justify-center rounded-full border border-white/12 bg-surface-1 text-muted hover:text-ink disabled:opacity-50"
          >
            <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={autoCutout}
          onChange={(event) => setAutoCutout(event.target.checked)}
          disabled={isWorking}
          className="size-4 accent-kerb-red"
        />
        <Sparkles className="size-4 shrink-0 text-kerb-red" strokeWidth={1.75} aria-hidden />
        <span>Remover fundo automaticamente (remove.bg)</span>
      </label>

      <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleChange} tabIndex={-1} />

      {notice && (
        <p role="alert" className={`text-sm ${notice.kind === "error" ? "text-danger" : "text-gold"}`}>
          {notice.text}
        </p>
      )}
      <p className="text-xs text-muted">
        Fica melhor com uma foto do peito para cima, de frente. O recorte remove o fundo para o piloto flutuar na carta.
      </p>
    </div>
  );
}
