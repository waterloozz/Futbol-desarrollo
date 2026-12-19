const API_URL = (window.CONFIG_API?.url ?? "http://localhost:3000/api").replace(/\/$/, "");
const URL_LOGIN = new URL("../login/index.html", document.currentScript.src).href;
const RUTAS_SIN_EXPIRACION = ["/auth/login", "/auth/registro", "/auth/logout"];
const CLAVES_SESION = ["token", "rol", "usuario", "usuarioId"];

function guardarSesion(token, usuario) {
  localStorage.setItem("token", token);
  localStorage.setItem("rol", usuario.rol);
  localStorage.setItem("usuario", usuario.email);
  localStorage.setItem("usuarioId", String(usuario.id));
}

function limpiarSesion() {
  CLAVES_SESION.forEach((clave) => localStorage.removeItem(clave));
}

function sesionExpirada() {
  limpiarSesion();
  window.location.replace(`${URL_LOGIN}?sesion=expirada`);
}

async function pedir(metodo, ruta, { cuerpo, consulta } = {}) {
  const url = new URL(`${API_URL}${ruta}`);
  for (const [clave, valor] of Object.entries(consulta ?? {})) {
    if (valor !== undefined && valor !== null && valor !== "") url.searchParams.set(clave, valor);
  }

  const token = localStorage.getItem("token");
  const cabeceras = {};
  if (cuerpo !== undefined) cabeceras["Content-Type"] = "application/json";
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    };
  }

  const json = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);

  if (respuesta.ok) {
    return { ok: true, status: respuesta.status, datos: json?.data ?? null, meta: json?.meta };
  }
  if (respuesta.status === 401 && token && !RUTAS_SIN_EXPIRACION.includes(ruta)) {
    sesionExpirada();
  }
  return {
    ok: false,
    status: respuesta.status,
    error: json?.error ?? "Ocurrió un error inesperado. Inténtalo de nuevo.",
    errores: json?.errores,
  };
}

function abrirSesion(respuesta) {
  if (!respuesta.ok) return respuesta;
  guardarSesion(respuesta.datos.token, respuesta.datos.usuario);
  return { ...respuesta, datos: respuesta.datos.usuario };
}

async function iniciarSesion(email, password) {
  return abrirSesion(await pedir("POST", "/auth/login", { cuerpo: { email, password } }));
}

async function registrarCuenta(datos) {
  return abrirSesion(await pedir("POST", "/auth/registro", { cuerpo: datos }));
}

async function terminarSesion() {
  await pedir("POST", "/auth/logout");
  limpiarSesion();
}

function obtenerResumen() {
  return pedir("GET", "/resumen");
}

function obtenerPartidos(consulta) {
  return pedir("GET", "/partidos", { consulta });
}

function obtenerPartido(id) {
  return pedir("GET", `/partidos/${id}`);
}

function crearPartido(datos) {
  return pedir("POST", "/partidos", { cuerpo: datos });
}

function actualizarPartido(id, datos) {
  return pedir("PUT", `/partidos/${id}`, { cuerpo: datos });
}

function eliminarPartido(id) {
  return pedir("DELETE", `/partidos/${id}`);
}

function registrarAcontecimiento(partidoId, datos) {
  return pedir("POST", `/partidos/${partidoId}/acontecimientos`, { cuerpo: datos });
}

function borrarAcontecimiento(partidoId, id) {
  return pedir("DELETE", `/partidos/${partidoId}/acontecimientos/${id}`);
}

function obtenerEquipos() {
  return pedir("GET", "/equipos");
}

function obtenerArbitros() {
  return pedir("GET", "/arbitros");
}

function crearArbitro(datos) {
  return pedir("POST", "/arbitros", { cuerpo: datos });
}

function eliminarArbitro(id) {
  return pedir("DELETE", `/arbitros/${id}`);
}

function obtenerPerfil() {
  return pedir("GET", "/perfil");
}

function actualizarPerfil(datos) {
  return pedir("PUT", "/perfil", { cuerpo: datos });
}
