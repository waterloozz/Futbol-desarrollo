import { fallo, ok } from "../utils/respuestas.js";
import { validarPerfil } from "../utils/validacion.js";

const ASOCIACION_POR_DEFECTO = "Asociación Nacional de Árbitros";

function conValoresPorDefecto(usuario) {
  return {
    ...usuario.toJSON(),
    asociacion: usuario.asociacion || ASOCIACION_POR_DEFECTO,
    telefono: usuario.telefono || "",
  };
}

export function obtener(req, res) {
  return ok(res, conValoresPorDefecto(req.usuario));
}

export async function actualizar(req, res) {
  const datos = req.body ?? {};
  const errores = validarPerfil(datos);
  if (errores) return fallo(res, 422, "Revisa los datos.", errores);

  await req.usuario.update({
    asociacion: (datos.asociacion ?? "").trim(),
    telefono: datos.telefono.trim(),
  });
  return ok(res, conValoresPorDefecto(req.usuario));
}
