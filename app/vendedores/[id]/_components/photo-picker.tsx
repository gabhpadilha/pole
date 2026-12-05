"use client";

import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { useLocalValue, writeLocalValue } from "@/hooks/use-local-value";
import { photoKey } from "@/lib/storage-keys";

/** Altura máxima da foto guardada: o bastante para a carta, leve para o aparelho. */
const MAX_HEIGHT = 900;

function resize(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, MAX_HEIGHT / image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Imagem ilegível"));
    };
    image.src = url;
  });
}

/** Trocar a foto da carta. No protótipo, a foto fica só neste aparelho. */
export function PhotoPicker({ sellerId }: { sellerId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const photo = useLocalValue(photoKey(sellerId));
  const [hasError, setHasError] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const saved = writeLocalValue(photoKey(sellerId), await resize(file));
      setHasError(!saved);
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-11 flex-1 -skew-x-10 items-center justify-center gap-2 rounded-sm bg-kerb-red font-semibold text-on-red"
        >
          <span className="flex skew-x-10 items-center gap-2">
            <Camera className="size-5" strokeWidth={1.5} aria-hidden />
            {photo ? "Trocar foto" : "Colocar foto"}
          </span>
        </button>
        {photo && (
          <button
            type="button"
            onClick={() => writeLocalValue(photoKey(sellerId), null)}
            aria-label="Tirar a foto"
            className="flex size-11 -skew-x-10 items-center justify-center rounded-sm border border-line text-muted"
          >
            <Trash2 className="size-5 skew-x-10" strokeWidth={1.5} aria-hidden />
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleChange} tabIndex={-1} />
      {hasError && (
        <p role="alert" className="text-sm text-danger">
          Não deu para usar essa foto. Tente outra, de preferência tirada com o celular em pé.
        </p>
      )}
      <p className="text-xs text-muted">
        Fica melhor com uma foto do peito para cima, de frente, com fundo liso. No protótipo, a foto fica só neste aparelho.
      </p>
    </div>
  );
}
