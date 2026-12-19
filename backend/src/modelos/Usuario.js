import { DataTypes } from "sequelize";
import { db } from "../db.js";

export const CATEGORIAS = ["FIFA", "Primera División", "Primera B", "Segunda División", "Amateur"];

export const Usuario = db.define("Usuario", {
  nombre: {
    type: DataTypes.STRING(120),
    allowNull: false,
    validate: { len: [3, 120] },
  },
  email: {
    type: DataTypes.STRING(160),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  rol: {
    type: DataTypes.ENUM("admin", "arbitro"),
    allowNull: false,
    defaultValue: "arbitro",
  },
  rut: { type: DataTypes.STRING(12), unique: true },
  telefono: { type: DataTypes.STRING(20) },
  categoria: { type: DataTypes.STRING(40), validate: { isIn: [CATEGORIAS] } },
  asociacion: { type: DataTypes.STRING(120) },
});

Usuario.prototype.toJSON = function toJSON() {
  const valores = { ...this.get() };
  delete valores.passwordHash;
  return valores;
};
