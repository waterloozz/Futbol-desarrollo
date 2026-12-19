import { Acontecimiento, Partido, db } from "../modelos/index.js";
import { fallo, ok, sinContenido } from "../utils/respuestas.js";
import { validarAcontecimiento } from "../utils/validacion.js";

function ajustarTotales(partido, acontecimiento, paso) {
  const suma = (valor) => Math.max(0, (valor ?? 0) + paso);
  if (acontecimiento.tipo === "Gol") {
    if (acontecimiento.equipo === partido.local) {
      partido.golesLocal = suma(partido.golesLocal);
    } else {
      partido.golesVisitante = suma(partido.golesVisitante);
    }
  } else if (acontecimiento.tipo === "Tarjeta amarilla") {
    partido.amarillas = suma(partido.amarillas);
  } else if (acontecimiento.tipo === "Tarjeta roja") {
    partido.rojas = suma(partido.rojas);
  }
}

async function buscarAcontecimiento(req) {
  const id = Number(req.params.acontecimientoId);
  if (!Number.isInteger(id)) return null;
  return Acontecimiento.findOne({ where: { id, partidoId: req.partido.id } });
}

function camposDelAcontecimiento(datos) {
  return {
    minuto: Number(datos.minuto),
    equipo: datos.equipo.trim(),
    jugador: datos.jugador.trim(),
    tipo: datos.tipo,
  };
}

export async function listar(req, res) {
  const acontecimientos = await Acontecimiento.findAll({
    where: { partidoId: req.partido.id },
    order: [["minuto", "ASC"], ["id", "ASC"]],
  });
  return ok(res, acontecimientos);
}

export async function obtener(req, res) {
  const acontecimiento = await buscarAcontecimiento(req);
  if (!acontecimiento) return fallo(res, 404, "Acontecimiento no encontrado.");
  return ok(res, acontecimiento);
}

export async function crear(req, res) {
  const datos = req.body ?? {};
  const errores = validarAcontecimiento(datos, req.partido);
  if (errores) return fallo(res, 422, "Revisa los datos.", errores);

  const acontecimiento = await db.transaction(async (transaction) => {
    const nuevo = await Acontecimiento.create(
      { ...camposDelAcontecimiento(datos), partidoId: req.partido.id },
      { transaction },
    );
    ajustarTotales(req.partido, nuevo, 1);
    await req.partido.save({ transaction });
    return nuevo;
  });
  const partido = await Partido.findByPk(req.partido.id);
  return ok(res, { ...acontecimiento.toJSON(), partido }, 201);
}

export async function actualizar(req, res) {
  const acontecimiento = await buscarAcontecimiento(req);
  if (!acontecimiento) return fallo(res, 404, "Acontecimiento no encontrado.");
  const datos = req.body ?? {};
  const errores = validarAcontecimiento(datos, req.partido);
  if (errores) return fallo(res, 422, "Revisa los datos.", errores);

  await db.transaction(async (transaction) => {
    ajustarTotales(req.partido, acontecimiento, -1);
    await acontecimiento.update(camposDelAcontecimiento(datos), { transaction });
    ajustarTotales(req.partido, acontecimiento, 1);
    await req.partido.save({ transaction });
  });
  const partido = await Partido.findByPk(req.partido.id);
  return ok(res, { ...acontecimiento.toJSON(), partido });
}

export async function eliminar(req, res) {
  const acontecimiento = await buscarAcontecimiento(req);
  if (!acontecimiento) return fallo(res, 404, "Acontecimiento no encontrado.");

  await db.transaction(async (transaction) => {
    ajustarTotales(req.partido, acontecimiento, -1);
    await acontecimiento.destroy({ transaction });
    await req.partido.save({ transaction });
  });
  return sinContenido(res);
}
