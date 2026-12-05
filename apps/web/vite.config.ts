import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import portless from "unplugin-portless/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_CONVEX_URL } = loadEnv(mode, process.cwd(), "VITE_");
  return {
    plugins: [
      portless(),
      tailwindcss(),
      tanstackStart(),
      nitro({
        devProxy:
          VITE_CONVEX_URL === undefined
            ? {}
            : { "/api/*/sync": { target: VITE_CONVEX_URL, ws: true } },
      }),
      viteReact({ compiler: true }),
    ],
    resolve: {
      tsconfigPaths: true,
    },
  };
});
