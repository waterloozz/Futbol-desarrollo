import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { Sequelize } from "sequelize";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const carpetaDatos = path.join(raiz, "datos");
fs.mkdirSync(carpetaDatos, { recursive: true });

export const db = new Sequelize({
  dialect: "sqlite",
  storage: path.join(carpetaDatos, "app.sqlite"),
  logging: false,
});
