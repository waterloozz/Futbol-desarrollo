// [IA] inicio · ia/2026-11-09_cbenavidesp_pagina-no-encontrada.md
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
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

const PAGINAS = [
  "index.html",
  "404.html",
  "login/index.html",
  "login/registro.html",
  "usuario/dashboard.html",
  "usuario/partidos.html",
  "usuario/perfil.html",
  "admin/usuarios.html",
];

const SCRIPTS_CLASICOS = [
  "comun/api.js",
  "comun/sesion.js",
  "comun/menu.js",
  "comun/componentes.js",
  "comun/partidos.js",
  "login/login.js",
  "login/registro.js",
  "usuario/dashboard.js",
  "admin/registro-arbitros.js",
];

function copiarScriptsClasicos() {
  let salida = "dist";
  return {
    name: "copiar-scripts-clasicos",
    apply: "build",
    configResolved(config) {
      salida = config.build.outDir;
    },
    closeBundle() {
      for (const archivo of SCRIPTS_CLASICOS) {
        const destino = path.resolve(salida, archivo);
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.copyFileSync(path.resolve(archivo), destino);
      }
    },
  };
}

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
    plugins: [tailwindcss(), pagina404(), configuracionApi(urlApi), copiarScriptsClasicos()],
    build: {
      rollupOptions: {
        input: Object.fromEntries(PAGINAS.map((pagina) => [pagina.replace(/\/|\.html$/g, (c) => (c === "/" ? "-" : "")), path.resolve(pagina)])),
      },
    },
  };
});
