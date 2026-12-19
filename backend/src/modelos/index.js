import { db } from "../db.js";
import { Usuario } from "./Usuario.js";
import { Equipo } from "./Equipo.js";
import { Partido } from "./Partido.js";
import { Acontecimiento } from "./Acontecimiento.js";

Usuario.hasMany(Partido, { foreignKey: "arbitroId", as: "partidos", onDelete: "SET NULL" });
Partido.belongsTo(Usuario, { foreignKey: "arbitroId", as: "arbitro" });

Partido.hasMany(Acontecimiento, {
  foreignKey: { name: "partidoId", allowNull: false },
  as: "acontecimientos",
  onDelete: "CASCADE",
});
Acontecimiento.belongsTo(Partido, { foreignKey: "partidoId", as: "partido" });

export { db, Usuario, Equipo, Partido, Acontecimiento };
