import { fallo } from "../utils/respuestas.js";

export function rutaNoEncontrada(req, res) {
  return fallo(res, 404, "La ruta solicitada no existe.");
}

export function manejarErrores(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return fallo(res, 400, "El cuerpo de la petición no es un JSON válido.");
  }
  if (err.type === "entity.too.large") {
    return fallo(res, 400, "El cuerpo de la petición es demasiado grande.");
  }
  if (err.name === "SequelizeUniqueConstraintError") {
    return fallo(res, 409, "Ya existe un registro con esos datos.");
  }
  if (err.name === "SequelizeValidationError") {
    return fallo(res, 422, "Revisa los datos.");
  }
  console.error(err);
  return fallo(res, 500, "Ocurrió un error inesperado.");
}
