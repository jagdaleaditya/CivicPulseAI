import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { createRequire } from "node:module";
import { cwd, env } from "node:process";

export default defineConfig(({ command, mode }) => {
  const local =
    command === "serve" &&
    (mode === "standalone" ||
      loadEnv(mode, cwd(), "CIVIC_").CIVIC_LOCAL === "1");
  if (!local)
    return {
      plugins: [react()],
      server: { proxy: { "/api": "http://127.0.0.1:5000" } },
    };
  return {
    define: {
      "import.meta.env.VITE_API_URL": '""',
      "import.meta.env.VITE_API_BASE_URL": '""',
    },
    plugins: [
      react(),
      {
        name: "local-civic-api",
        configureServer(server) {
          env.CIVIC_LOCAL = "1";
          const load = createRequire(import.meta.url);
          const app = load("../server/server.js");
          server.middlewares.use((req, res, next) =>
            req.url.startsWith("/api/") ? app(req, res) : next(),
          );
        },
      },
    ],
  };
});
