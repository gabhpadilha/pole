import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // WASM do MediaPipe copiado no postinstall.
    "public/mediapipe/**",
    // Projeto do vídeo de apresentação (HyperFrames), fora do app.
    "docs/negocio/video-hyperframes/**",
    "docs/negocio/video-hyperframes-v2/**",
    "docs/negocio/video-hyperframes-vertical/**",
  ]),
]);

export default eslintConfig;
