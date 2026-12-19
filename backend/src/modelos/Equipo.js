import { DataTypes } from "sequelize";
import { db } from "../db.js";

export const Equipo = db.define("Equipo", {
  nombre: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  iniciales: { type: DataTypes.STRING(5), allowNull: false },
  ciudad: { type: DataTypes.STRING(80), allowNull: false },
  estadio: { type: DataTypes.STRING(120), allowNull: false },
});
