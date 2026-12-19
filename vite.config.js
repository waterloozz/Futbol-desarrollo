// [IA] inicio · ia/2026-11-09_cbenavidesp_pagina-no-encontrada.md
import { defineConfig, loadEnv } from "vite";
import fs from "node:fs";
import path from "node:path";

function pagina404() {
  return {
    name: "pagina-no-encontrada",
    configureServer(server) {
      return () => {
        server.middlewares.use((req, res, next) => {
          const ruta = decodeURIComponent(req.url.split("?")[0]);
          const archivo = path.join(server.config.root, ruta);
          const pideHtml = (req.headers.accept || "").includes("text/html");
          if (!pideHtml || fs.existsSync(archivo)) return next();
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(fs.readFileSync(path.join(server.config.root, "404.html")));
        });
      };
    },
  };
}
// [IA] fin

function configuracionApi(url) {
  return {
    name: "configuracion-api",
    transformIndexHtml() {
      return [
        {
          tag: "script",
          children: `window.CONFIG_API = ${JSON.stringify({ url })};`,
          injectTo: "head-prepend",
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const urlApi = env.VITE_API_URL || "http://localhost:3000/api";
  return {
    appType: "mpa",
    plugins: [pagina404(), configuracionApi(urlApi)],
  };
});
