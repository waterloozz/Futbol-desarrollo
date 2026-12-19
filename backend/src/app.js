import express from "express";
import cors from "cors";
import rutas from "./rutas/index.js";
import { manejarErrores, rutaNoEncontrada } from "./middlewares/errores.js";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: process.env.ORIGEN_FRONTEND }));
app.use(express.json({ limit: "100kb" }));

app.use("/api", rutas);
app.use(rutaNoEncontrada);
app.use(manejarErrores);
