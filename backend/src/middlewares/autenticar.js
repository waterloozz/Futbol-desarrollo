import jwt from "jsonwebtoken";
import { Usuario } from "../modelos/index.js";
import { fallo } from "../utils/respuestas.js";

export async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token) {
    return fallo(res, 401, "Debes iniciar sesión.");
  }
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRETO);
  } catch {
    return fallo(res, 401, "Tu sesión expiró. Inicia sesión nuevamente.");
  }
  const usuario = await Usuario.findByPk(payload.id);
  if (!usuario) {
    return fallo(res, 401, "Tu sesión ya no es válida. Inicia sesión nuevamente.");
  }
  req.usuario = usuario;
  next();
}

export function soloAdmin(req, res, next) {
  if (req.usuario.rol !== "admin") {
    return fallo(res, 403, "Esta acción es solo para administradores.");
  }
  next();
}
