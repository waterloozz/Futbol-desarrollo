import { Acontecimiento, Partido } from "../modelos/index.js";
import { ok } from "../utils/respuestas.js";

const incluirActa = [{ model: Acontecimiento, as: "acontecimientos" }];

export async function obtener(req, res) {
  const [totalPartidos, programados, finalizados, amarillas, rojas, proximos, ultimosResultados] =
    await Promise.all([
      Partido.count(),
      Partido.count({ where: { estado: "programado" } }),
      Partido.count({ where: { estado: "finalizado" } }),
      Partido.sum("amarillas", { where: { estado: "finalizado" } }),
      Partido.sum("rojas", { where: { estado: "finalizado" } }),
      Partido.findAll({
        where: { estado: "programado" },
        include: incluirActa,
        order: [["fecha", "ASC"], ["hora", "ASC"]],
        limit: 3,
      }),
      Partido.findAll({
        where: { estado: "finalizado" },
        include: incluirActa,
        order: [["fecha", "DESC"], ["hora", "DESC"]],
        limit: 3,
      }),
    ]);

  return ok(res, {
    nombre: req.usuario.nombre,
    totalPartidos,
    programados,
    finalizados,
    tarjetas: (amarillas ?? 0) + (rojas ?? 0),
    proximos,
    ultimosResultados,
  });
}
