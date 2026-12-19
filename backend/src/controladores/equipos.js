import { Equipo } from "../modelos/index.js";
import { fallo, ok } from "../utils/respuestas.js";

export async function listar(req, res) {
  const equipos = await Equipo.findAll({ order: [["id", "ASC"]] });
  return ok(res, equipos);
}

export async function obtener(req, res) {
  const id = Number(req.params.id);
  const equipo = Number.isInteger(id) ? await Equipo.findByPk(id) : null;
  if (!equipo) return fallo(res, 404, "Equipo no encontrado.");
  return ok(res, equipo);
}
