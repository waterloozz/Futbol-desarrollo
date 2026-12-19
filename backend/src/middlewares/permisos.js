import { Partido } from "../modelos/index.js";
import { fallo } from "../utils/respuestas.js";

export async function cargarPartido(req, res, next) {
  const id = Number(req.params.id);
  const partido = Number.isInteger(id) ? await Partido.findByPk(id) : null;
  if (!partido) {
    return fallo(res, 404, "Partido no encontrado.");
  }
  req.partido = partido;
  next();
}

export function soloArbitroDelPartidoOAdmin(req, res, next) {
  const esAdmin = req.usuario.rol === "admin";
  const esAutor = req.partido.arbitroId === req.usuario.id;
  if (!esAdmin && !esAutor) {
    return fallo(res, 403, "Solo el árbitro del partido o un administrador puede hacer esto.");
  }
  next();
}
