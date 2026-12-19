import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { db, Usuario, Equipo, Partido, Acontecimiento } from "../src/modelos/index.js";
import { normalizarRut } from "../src/utils/validacion.js";
import { RONDAS_HASH } from "../src/utils/usuarios.js";

const carpetaMocks = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/mocks");
const leer = (archivo) => JSON.parse(fs.readFileSync(path.join(carpetaMocks, archivo), "utf8"));

const CLAVES_ESPECIALES = { "admin@futbolapp.cl": "admin123", "arbitro@futbolapp.cl": "arbitro123" };
const claveDe = (email) => CLAVES_ESPECIALES[email] ?? `${email.split("@")[0]}123`;

await db.sync({ force: true });

const equipos = leer("equipos.json");
await Equipo.bulkCreate(equipos.map(({ id, nombre, iniciales, ciudad, estadio }) => ({ id, nombre, iniciales, ciudad, estadio })));

const usuarios = leer("usuarios.json");
for (const u of usuarios) {
  await Usuario.create({
    id: u.id,
    nombre: u.nombre,
    email: u.email,
    rol: u.rol,
    rut: u.rut ? normalizarRut(u.rut) : null,
    telefono: u.telefono ?? null,
    categoria: u.categoria ?? null,
    passwordHash: await bcrypt.hash(claveDe(u.email), RONDAS_HASH),
  });
}

const partidos = leer("partidos.json");
for (const p of partidos) {
  const { acontecimientos = [], ...campos } = p;
  await Partido.create({ ...campos, arbitroId: p.arbitroId ?? null });
  await Acontecimiento.bulkCreate(
    acontecimientos.map(({ minuto, equipo, jugador, tipo }) => ({ minuto, equipo, jugador, tipo, partidoId: p.id })),
  );
}

console.log(
  `Base de datos sembrada: ${equipos.length} equipos, ${usuarios.length} usuarios, ${partidos.length} partidos.`,
);
await db.close();
