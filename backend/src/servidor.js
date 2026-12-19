import { app } from "./app.js";
import { db } from "./modelos/index.js";

for (const variable of ["JWT_SECRETO", "ORIGEN_FRONTEND"]) {
  if (!process.env[variable]) {
    console.error(`Falta la variable ${variable}. Copia .env.example a .env y complétala.`);
    process.exit(1);
  }
}

await db.sync();

const puerto = Number(process.env.PUERTO) || 3000;
app.listen(puerto, () => {
  console.log(`API escuchando en http://localhost:${puerto}/api`);
});
