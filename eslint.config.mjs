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
    // Scripts que geram os tutoriais e o guia da marca (Node, fora do app).
    "docs/**",
  ]),
]);

export default eslintConfig;
