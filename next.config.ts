import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // A foto da carta sobe por Server Action (até ~2 MB depois de reduzida no aparelho).
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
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
