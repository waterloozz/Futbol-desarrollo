import { Op } from "sequelize";
import { Acontecimiento, Equipo, Partido, Usuario, db } from "../modelos/index.js";
import { fallo, listado, ok, sinContenido } from "../utils/respuestas.js";
import { parsearEntero, validarPartido } from "../utils/validacion.js";

const LIMITE_POR_DEFECTO = 12;
const LIMITE_MAXIMO = 50;

const incluirActa = [{ model: Acontecimiento, as: "acontecimientos" }];
const ordenActa = [{ model: Acontecimiento, as: "acontecimientos" }, "minuto", "ASC"];

const ORDENES = {
  recientes: [["fecha", "DESC"], ["hora", "DESC"], ["id", "DESC"]],
  antiguos: [["fecha", "ASC"], ["hora", "ASC"], ["id", "ASC"]],
  local: [["local", "ASC"], ["fecha", "ASC"], ["id", "ASC"]],
};

const escaparLike = (texto) => texto.replace(/[\\%_]/g, (c) => `\\${c}`);

const aNumeroONulo = (valor) => (valor === null || valor === undefined || valor === "" ? null : Number(valor));

function camposDelPartido(datos) {
  return {
    fecha: datos.fecha.trim(),
    hora: datos.hora.trim(),
    local: datos.local.trim(),
    visitante: datos.visitante.trim(),
    cancha: datos.cancha.trim(),
    estado: datos.estado ?? "programado",
    golesLocal: aNumeroONulo(datos.golesLocal),
    golesVisitante: aNumeroONulo(datos.golesVisitante),
    amarillas: Number(datos.amarillas) || 0,
    rojas: Number(datos.rojas) || 0,
    observaciones: typeof datos.observaciones === "string" ? datos.observaciones.trim() : "",
  };
}

async function errorEquipos(datos) {
  const equipos = await Equipo.findAll({ where: { nombre: [datos.local, datos.visitante] } });
  const nombres = new Set(equipos.map((e) => e.nombre));
  const errores = {};
  if (!nombres.has(datos.local)) errores.local = "El equipo local no existe.";
  if (!nombres.has(datos.visitante)) errores.visitante = "El equipo visitante no existe.";
  return Object.keys(errores).length > 0 ? errores : null;
}

async function resolverArbitro(req, datos, existente = null) {
  if (req.usuario.rol !== "admin") {
    return { arbitroId: existente ? existente.arbitroId : req.usuario.id };
  }
  if (datos.arbitroId === undefined) {
    return { arbitroId: existente ? existente.arbitroId : null };
  }
  if (datos.arbitroId === null || datos.arbitroId === "") {
    return { arbitroId: null };
  }
  const arbitro = await Usuario.findOne({ where: { id: Number(datos.arbitroId), rol: "arbitro" } });
  if (!arbitro) return { errores: { arbitroId: "El árbitro seleccionado no existe." } };
  return { arbitroId: arbitro.id };
}

async function validarTodo(req, datos, existente = null) {
  const errores = validarPartido(datos);
  if (errores) return { errores };
  const erroresEquipos = await errorEquipos(datos);
  if (erroresEquipos) return { errores: erroresEquipos };
  const arbitro = await resolverArbitro(req, datos, existente);
  if (arbitro.errores) return { errores: arbitro.errores };
  return { arbitroId: arbitro.arbitroId };
}

export async function listar(req, res) {
  const { busqueda, estado, orden = "recientes" } = req.query;
  const pagina = parsearEntero(req.query.pagina, 1);
  const limite = parsearEntero(req.query.limite, LIMITE_POR_DEFECTO, { max: LIMITE_MAXIMO });

  if (pagina === null || limite === null) {
    return fallo(res, 400, `Los parámetros pagina y limite deben ser enteros positivos (limite máximo ${LIMITE_MAXIMO}).`);
  }
  if (!ORDENES[orden]) {
    return fallo(res, 400, "El parámetro orden debe ser recientes, antiguos o local.");
  }
  if (estado !== undefined && estado !== "" && !["programado", "finalizado"].includes(estado)) {
    return fallo(res, 400, "El parámetro estado debe ser programado o finalizado.");
  }
  if (busqueda !== undefined && typeof busqueda !== "string") {
    return fallo(res, 400, "El parámetro busqueda debe ser texto.");
  }

  const where = {};
  if (estado) where.estado = estado;
  const termino = (busqueda ?? "").trim();
  if (termino) {
    const patron = `%${escaparLike(termino)}%`;
    const coincide = (campo) => db.where(db.fn("lower", db.col(campo)), { [Op.like]: patron.toLowerCase() });
    where[Op.or] = [coincide("Partido.local"), coincide("Partido.visitante"), coincide("Partido.cancha")];
  }

  const { rows, count } = await Partido.findAndCountAll({
    where,
    include: incluirActa,
    order: [...ORDENES[orden], ordenActa],
    limit: limite,
    offset: (pagina - 1) * limite,
    distinct: true,
  });
  return listado(res, rows, { pagina, limite, total: count, paginas: Math.max(1, Math.ceil(count / limite)) });
}

export async function obtener(req, res) {
  const partido = await Partido.findByPk(req.partido.id, { include: incluirActa, order: [ordenActa] });
  return ok(res, partido);
}

export async function crear(req, res) {
  const datos = req.body ?? {};
  const validacion = await validarTodo(req, datos);
  if (validacion.errores) {
    return fallo(res, 422, "Revisa los datos.", validacion.errores);
  }
  const partido = await Partido.create({ ...camposDelPartido(datos), arbitroId: validacion.arbitroId });
  const completo = await Partido.findByPk(partido.id, { include: incluirActa });
  return ok(res, completo, 201);
}

export async function actualizar(req, res) {
  const datos = req.body ?? {};
  const validacion = await validarTodo(req, datos, req.partido);
  if (validacion.errores) {
    return fallo(res, 422, "Revisa los datos.", validacion.errores);
  }
  await req.partido.update({ ...camposDelPartido(datos), arbitroId: validacion.arbitroId });
  const completo = await Partido.findByPk(req.partido.id, { include: incluirActa, order: [ordenActa] });
  return ok(res, completo);
}

export async function eliminar(req, res) {
  await req.partido.destroy();
  return sinContenido(res);
}
