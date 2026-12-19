import { DataTypes } from "sequelize";
import { db } from "../db.js";

export const TIPOS_ACONTECIMIENTO = ["Gol", "Tarjeta amarilla", "Tarjeta roja"];

export const Acontecimiento = db.define("Acontecimiento", {
  minuto: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 130 },
  },
  equipo: { type: DataTypes.STRING(80), allowNull: false },
  jugador: { type: DataTypes.STRING(120), allowNull: false },
  tipo: {
    type: DataTypes.ENUM(...TIPOS_ACONTECIMIENTO),
    allowNull: false,
  },
});
