import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import fs from "node:fs";
import path from "node:path";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
  ],
  server: {
    port: 5173,
    allowedHosts: true,
    host: "0.0.0.0",
    https: {
      key: fs.readFileSync(path.resolve(import.meta.dirname, "certs/key.pem")),
      cert: fs.readFileSync(
        path.resolve(import.meta.dirname, "certs/cert.pem"),
      ),
    },
  },
});

export default config;
