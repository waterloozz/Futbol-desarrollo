import { Router } from "express";
import { autenticar, soloAdmin } from "../middlewares/autenticar.js";
import { cargarPartido, soloArbitroDelPartidoOAdmin } from "../middlewares/permisos.js";
import * as auth from "../controladores/auth.js";
import * as partidos from "../controladores/partidos.js";
import * as acontecimientos from "../controladores/acontecimientos.js";
import * as arbitros from "../controladores/arbitros.js";
import * as equipos from "../controladores/equipos.js";
import * as perfil from "../controladores/perfil.js";
import * as resumen from "../controladores/resumen.js";

const router = Router();

router.post("/auth/registro", auth.registro);
router.post("/auth/login", auth.login);
router.get("/auth/yo", autenticar, auth.yo);
router.post("/auth/logout", autenticar, auth.logout);

router.get("/resumen", autenticar, resumen.obtener);

router.get("/perfil", autenticar, perfil.obtener);
router.put("/perfil", autenticar, perfil.actualizar);

router.get("/equipos", autenticar, equipos.listar);
router.get("/equipos/:id", autenticar, equipos.obtener);

router.get("/partidos", autenticar, partidos.listar);
router.post("/partidos", autenticar, partidos.crear);
router.get("/partidos/:id", autenticar, cargarPartido, partidos.obtener);
router.put("/partidos/:id", autenticar, cargarPartido, soloArbitroDelPartidoOAdmin, partidos.actualizar);
router.delete("/partidos/:id", autenticar, cargarPartido, soloArbitroDelPartidoOAdmin, partidos.eliminar);

router.get("/partidos/:id/acontecimientos", autenticar, cargarPartido, acontecimientos.listar);
router.post(
  "/partidos/:id/acontecimientos",
  autenticar,
  cargarPartido,
  soloArbitroDelPartidoOAdmin,
  acontecimientos.crear,
);
router.get(
  "/partidos/:id/acontecimientos/:acontecimientoId",
  autenticar,
  cargarPartido,
  acontecimientos.obtener,
);
router.put(
  "/partidos/:id/acontecimientos/:acontecimientoId",
  autenticar,
  cargarPartido,
  soloArbitroDelPartidoOAdmin,
  acontecimientos.actualizar,
);
router.delete(
  "/partidos/:id/acontecimientos/:acontecimientoId",
  autenticar,
  cargarPartido,
  soloArbitroDelPartidoOAdmin,
  acontecimientos.eliminar,
);

router.get("/arbitros", autenticar, soloAdmin, arbitros.listar);
router.post("/arbitros", autenticar, soloAdmin, arbitros.crear);
router.get("/arbitros/:id", autenticar, soloAdmin, arbitros.obtener);
router.delete("/arbitros/:id", autenticar, soloAdmin, arbitros.eliminar);

export default router;
