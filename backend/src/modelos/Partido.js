import { DataTypes } from "sequelize";
import { db } from "../db.js";

export const Partido = db.define("Partido", {
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  hora: {
    type: DataTypes.STRING(5),
    allowNull: false,
    validate: { is: /^([01]\d|2[0-3]):[0-5]\d$/ },
  },
  local: { type: DataTypes.STRING(80), allowNull: false },
  visitante: { type: DataTypes.STRING(80), allowNull: false },
  golesLocal: { type: DataTypes.INTEGER, validate: { min: 0 } },
  golesVisitante: { type: DataTypes.INTEGER, validate: { min: 0 } },
  amarillas: { type: DataTypes.INTEGER, validate: { min: 0 } },
  rojas: { type: DataTypes.INTEGER, validate: { min: 0 } },
  estado: {
    type: DataTypes.ENUM("programado", "finalizado"),
    allowNull: false,
    defaultValue: "programado",
  },
  cancha: { type: DataTypes.STRING(120), allowNull: false },
  observaciones: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
});
