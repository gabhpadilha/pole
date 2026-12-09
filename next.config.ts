import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // A foto da carta sobe por Server Action (recorte até 2 MB em base64 e foto de até 3 MB para o servidor tirar o fundo).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Recorte de reserva da foto no servidor (lib/photo/person-matte.ts): binário nativo, fica fora do bundle.
  serverExternalPackages: ["onnxruntime-node"],
  // O modelo é lido do disco em tempo de execução e o binding nativo carrega a
  // libonnxruntime.so ao lado dele: o rastreio não enxerga nenhum dos dois sozinho.
  // A foto é trocada só em /eu (`segmentPhoto`): só essa rota leva o modelo.
  outputFileTracingIncludes: {
    "/eu": [
      "./models/modnet-portrait-q.onnx",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/libonnxruntime.so.1",
    ],
  },
  // A Vercel roda em Linux x64: corta os binários das outras plataformas (~250MB).
  outputFileTracingExcludes: {
    "/*": [
      "./node_modules/onnxruntime-node/bin/napi-v6/darwin/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v6/win32/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/arm64/**/*",
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Telas que viraram parte de outras na limpeza da navegação (2026-12-07).
  redirects() {
    return [
      { source: "/pilotos", destination: "/gp", permanent: false },
      { source: "/objetivos", destination: "/garagem", permanent: false },
      { source: "/vendedores/:id/garagem", destination: "/vendedores/:id", permanent: false },
    ];
  },
};

export default nextConfig;
