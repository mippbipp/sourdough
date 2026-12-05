import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import portless from "unplugin-portless/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    portless(),
    tailwindcss(),
    tanstackStart(),
    nitro(),
    viteReact({ compiler: true }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
});
