import { CATEGORIAS } from "../modelos/Usuario.js";
import { TIPOS_ACONTECIMIENTO } from "../modelos/Acontecimiento.js";

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_RUT = /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/;
const REGEX_TELEFONO = /^[+\d][\d\s-]{6,19}$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const texto = (valor) => (typeof valor === "string" ? valor.trim() : "");
const esEntero = (valor) => Number.isInteger(Number(valor)) && String(valor).trim() !== "";
const vacio = (valor) => valor === null || valor === undefined || valor === "";

export function normalizarEmail(email) {
  return texto(email).toLowerCase();
}

export function normalizarRut(rut) {
  const limpio = texto(rut).replace(/\./g, "").toUpperCase();
  const [cuerpo, dv] = limpio.split("-");
  return `${cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}-${dv}`;
}

function resultado(errores) {
  return Object.keys(errores).length > 0 ? errores : null;
}

export function validarRegistro(datos = {}) {
  const errores = {};
  if (texto(datos.nombre).length < 3) {
    errores.nombre = "Ingresa el nombre completo (mínimo 3 caracteres).";
  }
  if (!REGEX_RUT.test(texto(datos.rut))) {
    errores.rut = "Formato de RUT inválido. Debe incluir guion (ej: 12.345.678-5).";
  }
  if (!REGEX_EMAIL.test(texto(datos.email))) {
    errores.email = "Ingresa un email válido.";
  }
  if (texto(datos.telefono).replace(/\D/g, "").length < 8) {
    errores.telefono = "Ingresa un teléfono válido.";
  }
  if (!CATEGORIAS.includes(datos.categoria)) {
    errores.categoria = "Selecciona una categoría.";
  }
  if (typeof datos.password !== "string" || datos.password.length < 8) {
    errores.password = "La contraseña debe tener al menos 8 caracteres.";
  } else if (datos.password.length > 72) {
    errores.password = "La contraseña no puede superar los 72 caracteres.";
  }
  return resultado(errores);
}

export function validarLogin(datos = {}) {
  const errores = {};
  if (!REGEX_EMAIL.test(texto(datos.email))) {
    errores.email = "Ingresa un email válido.";
  }
  if (typeof datos.password !== "string" || datos.password === "") {
    errores.password = "Ingresa tu contraseña.";
  }
  return resultado(errores);
}

export function validarPerfil(datos = {}) {
  const errores = {};
  if (!REGEX_TELEFONO.test(texto(datos.telefono))) {
    errores.telefono = "Ingresa un teléfono válido.";
  }
  if (texto(datos.asociacion).length > 120) {
    errores.asociacion = "La asociación no puede superar los 120 caracteres.";
  }
  return resultado(errores);
}

function validarGoles(errores, campo, valor) {
  if (vacio(valor)) return;
  if (!esEntero(valor) || Number(valor) < 0) {
    errores[campo] = "Debe ser un número entero mayor o igual a 0.";
  }
}

export function validarPartido(datos = {}) {
  const errores = {};
  const local = texto(datos.local);
  const visitante = texto(datos.visitante);
  if (!local) errores.local = "Selecciona el equipo local.";
  if (!visitante) errores.visitante = "Selecciona el equipo visitante.";
  if (local && visitante && local === visitante) {
    errores.visitante = "El equipo local y el visitante no pueden ser el mismo.";
  }
  const fecha = texto(datos.fecha);
  if (!fecha) {
    errores.fecha = "Selecciona la fecha del encuentro.";
  } else if (!REGEX_FECHA.test(fecha) || Number.isNaN(Date.parse(fecha))) {
    errores.fecha = "La fecha debe tener formato AAAA-MM-DD.";
  }
  const hora = texto(datos.hora);
  if (!hora) {
    errores.hora = "Ingresa la hora del encuentro.";
  } else if (!REGEX_HORA.test(hora)) {
    errores.hora = "La hora debe tener formato HH:MM.";
  }
  if (!texto(datos.cancha)) errores.cancha = "Ingresa o selecciona el estadio.";
  if (datos.estado !== undefined && !["programado", "finalizado"].includes(datos.estado)) {
    errores.estado = "El estado debe ser programado o finalizado.";
  }
  validarGoles(errores, "golesLocal", datos.golesLocal);
  validarGoles(errores, "golesVisitante", datos.golesVisitante);
  validarGoles(errores, "amarillas", datos.amarillas);
  validarGoles(errores, "rojas", datos.rojas);
  if (datos.observaciones !== undefined && datos.observaciones !== null && typeof datos.observaciones !== "string") {
    errores.observaciones = "Las observaciones deben ser texto.";
  } else if (texto(datos.observaciones).length > 1000) {
    errores.observaciones = "Las observaciones no pueden superar los 1000 caracteres.";
  }
  return resultado(errores);
}

export function validarAcontecimiento(datos = {}, partido = null) {
  const errores = {};
  if (!esEntero(datos.minuto) || Number(datos.minuto) < 1 || Number(datos.minuto) > 130) {
    errores.minuto = "El minuto debe ser un número entre 1 y 130.";
  }
  if (!texto(datos.jugador)) {
    errores.jugador = "Ingresa el nombre del jugador.";
  } else if (texto(datos.jugador).length > 120) {
    errores.jugador = "El nombre del jugador no puede superar los 120 caracteres.";
  }
  if (!TIPOS_ACONTECIMIENTO.includes(datos.tipo)) {
    errores.tipo = "Selecciona un tipo de acontecimiento válido.";
  }
  if (!texto(datos.equipo)) {
    errores.equipo = "Selecciona el equipo.";
  } else if (partido && ![partido.local, partido.visitante].includes(texto(datos.equipo))) {
    errores.equipo = "El equipo debe ser el local o el visitante del partido.";
  }
  return resultado(errores);
}

export function parsearEntero(valor, porDefecto, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (valor === undefined || valor === "") return porDefecto;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < min || numero > max) return null;
  return numero;
}
