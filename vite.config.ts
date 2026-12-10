import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const stylesDir = fileURLToPath(new URL("./src/styles/", import.meta.url));

/**
 * Carrega o sprite SVG de ícones (src/styles/icons.svg) em tempo de build como módulo virtual,
 * expondo o markup e a lista de nomes de ícones disponíveis.
 */
function appIcons(): Plugin {
  const id = "virtual:ds-icons";
  const resolved = "\0" + id;
  const source = stylesDir + "icons.svg";
  return {
    name: "epistula-icons",
    resolveId: (request) => (request === id ? resolved : undefined),
    load(request) {
      if (request !== resolved) return;
      this.addWatchFile(source);
      const sprite = readFileSync(source, "utf8").trim();
      const names = [...sprite.matchAll(/<symbol id="i-([a-z0-9-]+)"/g)].map((m) => m[1]);
      if (names.length === 0) this.error("Nenhum ícone encontrado em src/styles/icons.svg");
      return `export const sprite = ${JSON.stringify(sprite)};\nexport const iconNames = ${JSON.stringify(names)};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), appIcons()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    // Pastas grandes que o app não importa: observá-las travava o Vite por minutos na primeira carga
    // (.tools tem o Strawberry Perl portátil do build do OpenSSL, com ~20 mil arquivos).
    watch: { ignored: ["**/src-tauri/**", "**/.tools/**", "**/dist/**"] },
  },
  envPrefix: ["VITE_", "TAURI_ENV_"],
  build: {
    target: "es2022",
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
  },
  test: {
    environment: "node",
    setupFiles: ["./vitest.setup.ts"],
    testTimeout: 15_000,
    hookTimeout: 15_000,
  },
});
