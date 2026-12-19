import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Usuario } from "../modelos/index.js";
import { fallo, ok, sinContenido } from "../utils/respuestas.js";
import { crearArbitro } from "../utils/usuarios.js";
import { normalizarEmail, validarLogin } from "../utils/validacion.js";

const HASH_FALSO = bcrypt.hashSync("contrasena-que-no-existe", 10);

function firmarToken(usuario) {
  return jwt.sign({ id: usuario.id, rol: usuario.rol }, process.env.JWT_SECRETO, {
    expiresIn: process.env.JWT_EXPIRA || "2h",
  });
}

export async function registro(req, res) {
  const resultado = await crearArbitro(req.body);
  if (resultado.usuario) {
    return ok(res, { token: firmarToken(resultado.usuario), usuario: resultado.usuario }, 201);
  }
  return fallo(res, resultado.estado, resultado.error, resultado.errores);
}

export async function login(req, res) {
  const errores = validarLogin(req.body);
  if (errores) {
    return fallo(res, 422, "Revisa los datos.", errores);
  }
  const usuario = await Usuario.findOne({ where: { email: normalizarEmail(req.body.email) } });
  const coincide = await bcrypt.compare(req.body.password, usuario?.passwordHash ?? HASH_FALSO);
  if (!usuario || !coincide) {
    return fallo(res, 401, "Email o contraseña incorrectos.");
  }
  return ok(res, { token: firmarToken(usuario), usuario });
}

export function yo(req, res) {
  return ok(res, req.usuario);
}

export function logout(req, res) {
  return sinContenido(res);
}
