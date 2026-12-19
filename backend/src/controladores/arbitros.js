import { Usuario } from "../modelos/index.js";
import { fallo, ok, sinContenido } from "../utils/respuestas.js";
import { crearArbitro } from "../utils/usuarios.js";

async function buscarArbitro(id) {
  const numero = Number(id);
  if (!Number.isInteger(numero)) return null;
  return Usuario.findOne({ where: { id: numero, rol: "arbitro" } });
}

export async function listar(req, res) {
  const arbitros = await Usuario.findAll({ where: { rol: "arbitro" }, order: [["id", "ASC"]] });
  return ok(res, arbitros);
}

export async function obtener(req, res) {
  const arbitro = await buscarArbitro(req.params.id);
  if (!arbitro) return fallo(res, 404, "No se encontró el árbitro.");
  return ok(res, arbitro);
}

export async function crear(req, res) {
  const resultado = await crearArbitro(req.body);
  if (resultado.usuario) return ok(res, resultado.usuario, 201);
  return fallo(res, resultado.estado, resultado.error, resultado.errores);
}

export async function eliminar(req, res) {
  const arbitro = await buscarArbitro(req.params.id);
  if (!arbitro) return fallo(res, 404, "No se encontró el árbitro.");
  await arbitro.destroy();
  return sinContenido(res);
}
