/**
 * Recorte principal, no servidor: máscara da pessoa pelo BiRefNet Portrait
 * (MIT) num Space ZeroGPU gratuito do Hugging Face (o mesmo Space do Cancha Club, por enquanto: `HF_SPACE_URL`).
 * Na mesma chamada o Space melhora a foto antes de recortar (rosto pelo GFPGAN,
 * o resto pelo Real-ESRGAN, mistura "leve"), e a carta usa a foto melhorada.
 * Recorta certo camisa escura em fundo escuro; o BiRefNet não cabe na Vercel
 * (~7GB de memória), por isso roda lá. Custo zero: cota de GPU diária da conta
 * gratuita (5 min/dia com `HF_TOKEN`).
 * Sem `HF_SPACE_URL`, ou com o Space dormindo/sem cota, quem chama segue para o
 * remove.bg e o MODNet. Só importe em Server Actions.
 */
import "server-only";
import sharp from "sharp";

const API_NAME = "enhance";
/** Space acordado responde em poucos segundos (a melhoria soma alguns); dormindo, leva minutos (aí vale a reserva). */
const HF_TIMEOUT_MS = 30_000;

export type HfEnhancedMatte = { photo: Buffer; mask: Buffer };

export function hasHfSpace(): boolean {
  return Boolean(process.env.HF_SPACE_URL);
}

function headers(): Record<string, string> {
  const token = process.env.HF_TOKEN;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Gradio 5 usa `/gradio_api/call`; versões antigas, `/call`. */
async function startCall(baseUrl: string, body: string, signal: AbortSignal): Promise<{ prefix: string; eventId: string }> {
  for (const prefix of ["/gradio_api/call", "/call"]) {
    const response = await fetch(`${baseUrl}${prefix}/${API_NAME}`, {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body,
      signal,
    });
    if (response.status === 404) continue;
    if (!response.ok) throw new Error(`Space respondeu ${response.status}.`);
    const started: unknown = await response.json();
    const eventId = typeof started === "object" && started !== null && "event_id" in started ? started.event_id : null;
    if (typeof eventId !== "string" || !eventId) throw new Error("Space: resposta inesperada ao iniciar.");
    return { prefix, eventId };
  }
  throw new Error(`Space sem a API /${API_NAME}.`);
}

/** Lê o stream (SSE) até o evento `complete` (ou `error`). */
function parseStream(text: string): [string, string] {
  const blocks = text.split(/\r?\n\r?\n/);
  for (const block of blocks) {
    const event = /^event: *(.+)$/m.exec(block)?.[1]?.trim();
    const data = /^data: *(.*)$/m.exec(block)?.[1] ?? "";
    if (event === "error") throw new Error(`Space: erro na máscara (${data.slice(0, 200)}).`);
    if (event === "complete") {
      // [foto melhorada (JPEG base64), máscara (PNG base64)]
      const parsed: unknown = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length === 2 && parsed.every((item) => typeof item === "string" && item.length > 0)) {
        return [parsed[0], parsed[1]];
      }
      throw new Error("Space: resultado inesperado.");
    }
  }
  throw new Error("Space: stream terminou sem resultado.");
}

/**
 * Foto melhorada (JPEG) e a máscara da pessoa nela (PNG em tons de cinza,
 * 255 = pessoa), as duas no mesmo tamanho da foto recebida.
 */
export async function hfEnhanceAndMatte(image: Buffer): Promise<HfEnhancedMatte> {
  const baseUrl = process.env.HF_SPACE_URL?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("HF_SPACE_URL não configurada.");

  const { width, height } = await sharp(image).metadata();
  if (!width || !height) throw new Error("Imagem sem dimensões.");

  const signal = AbortSignal.timeout(HF_TIMEOUT_MS);
  const { prefix, eventId } = await startCall(baseUrl, JSON.stringify({ data: [image.toString("base64")] }), signal);
  const stream = await fetch(`${baseUrl}${prefix}/${API_NAME}/${eventId}`, { headers: headers(), signal });
  if (!stream.ok) throw new Error(`Space respondeu ${stream.status} no resultado.`);
  const [photoBase64, maskBase64] = parseStream(await stream.text());

  const [photo, mask] = await Promise.all([
    sharp(Buffer.from(photoBase64, "base64")).resize(width, height, { fit: "fill" }).jpeg({ quality: 90 }).toBuffer(),
    sharp(Buffer.from(maskBase64, "base64"))
      .flatten({ background: "#000000" })
      .resize(width, height, { fit: "fill" })
      .greyscale()
      .extractChannel(0)
      .png()
      .toBuffer(),
  ]);
  return { photo, mask };
}
