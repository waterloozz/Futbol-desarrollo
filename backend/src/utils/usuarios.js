import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import { Usuario } from "../modelos/index.js";
import { normalizarEmail, normalizarRut, validarRegistro } from "./validacion.js";

export const RONDAS_HASH = 10;

export async function crearArbitro(datos) {
  const errores = validarRegistro(datos);
  if (errores) {
    return { estado: 422, error: "Revisa los datos.", errores };
  }

  const email = normalizarEmail(datos.email);
  const rut = normalizarRut(datos.rut);
  const repetido = await Usuario.findAll({ where: { [Op.or]: [{ email }, { rut }] } });
  const conflictos = {};
  if (repetido.some((u) => u.email === email)) {
    conflictos.email = "Ya existe un usuario con este email.";
  }
  if (repetido.some((u) => u.rut === rut)) {
    conflictos.rut = "Ya existe un árbitro con este RUT.";
  }
  if (Object.keys(conflictos).length > 0) {
    return { estado: 409, error: "Ya existe un usuario con esos datos.", errores: conflictos };
  }

  const usuario = await Usuario.create({
    nombre: datos.nombre.trim(),
    email,
    rut,
    telefono: datos.telefono.trim(),
    categoria: datos.categoria,
    rol: "arbitro",
    passwordHash: await bcrypt.hash(datos.password, RONDAS_HASH),
  });
  return { estado: 201, usuario };
}
