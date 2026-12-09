import { NextResponse } from "next/server";
import { isDemo } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const REMOVE_BG_URL = "https://api.remove.bg/v1.0/removebg";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Remove o fundo da foto do piloto usando a API do remove.bg.
 * A chave fica só no servidor (`REMOVE_BG_API_KEY`) e nunca vai para o navegador.
 */
export async function POST(request: Request) {
  // Só quem entrou no app gasta a cota do remove.bg.
  if (!isDemo) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims.sub) return NextResponse.json({ error: "Entre de novo para trocar a foto." }, { status: 401 });
  }

  const apiKey = process.env.REMOVE_BG_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { code: "MISSING_KEY", error: "o recorte automático ainda não está ligado." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Envie a imagem em multipart/form-data." }, { status: 400 });
  }

  const file = form.get("image");
  if (!(file instanceof Blob) || file.size === 0) {
    return NextResponse.json({ error: "Nenhuma imagem enviada." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "O arquivo enviado precisa ser uma imagem." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Imagem grande demais (máximo 10 MB)." }, { status: 413 });
  }

  const upstreamForm = new FormData();
  upstreamForm.append("image_file", file, "driver-photo");
  upstreamForm.append("size", "auto");
  upstreamForm.append("type", "person");
  upstreamForm.append("crop", "true");
  upstreamForm.append("format", "png");

  try {
    const upstream = await fetch(REMOVE_BG_URL, {
      method: "POST",
      headers: { "X-Api-Key": apiKey },
      body: upstreamForm,
    });

    if (!upstream.ok) {
      const message =
        upstream.status === 402
          ? "Acabaram os créditos gratuitos do remove.bg neste mês."
          : upstream.status === 403
            ? "Chave REMOVE_BG_API_KEY inválida ou revogada."
            : "Não foi possível recortar o fundo dessa foto.";
      return NextResponse.json({ code: "UPSTREAM_ERROR", error: message }, { status: upstream.status });
    }

    const cutout = await upstream.arrayBuffer();
    return new NextResponse(cutout, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Erro ao chamar remove.bg", error);
    return NextResponse.json(
      { code: "NETWORK_ERROR", error: "Falha de conexão com o serviço remove.bg." },
      { status: 502 },
    );
  }
}
