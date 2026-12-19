const EVENTOS = [
  { minuto: 12, jugador: "Juan Pérez", tipo: "Gol", lado: "local" },
  { minuto: 34, jugador: "Carlos Soto", tipo: "Amarilla" },
  { minuto: 67, jugador: "Arturo Vidal", tipo: "Gol", lado: "local" },
  { minuto: 80, jugador: "Rodrigo Echeverría", tipo: "Amarilla" },
];
const PASO_MS = 3000;
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function marcaDe(tipo) {
  const span = document.createElement("span");
  span.className = tipo === "Gol" ? "punto-gol" : "tarjeta-amarilla";
  return span;
}

function filaEvento(evento) {
  const li = document.createElement("li");
  li.className = "evento";
  const minuto = document.createElement("span");
  minuto.className = "evento__min";
  minuto.textContent = `${evento.minuto}'`;
  const nombre = document.createElement("span");
  nombre.className = "evento__nombre";
  nombre.textContent = evento.jugador;
  const tipo = document.createElement("span");
  tipo.className = "evento__tipo";
  tipo.textContent = evento.tipo;
  li.append(minuto, marcaDe(evento.tipo), nombre, tipo);
  return li;
}

function iniciarActa(marco) {
  const lista = marco.querySelector("[data-eventos]");
  const marcador = marco.querySelector("[data-marcador]");
  const estado = marco.querySelector("[data-estado]");
  const campoMinuto = marco.querySelector("[data-campo-minuto]");
  const campoJugador = marco.querySelector("[data-campo-jugador]");
  const botonPausa = marco.querySelector("[data-pausa]");

  let paso = 0;
  let goles = 0;
  let temporizador = null;
  let pausado = false;

  function mostrarCampos(evento) {
    campoMinuto.textContent = evento ? `${evento.minuto}'` : "—";
    campoJugador.textContent = evento ? evento.jugador : "Jugador";
    campoMinuto.classList.toggle("escribiendo", Boolean(evento));
    campoJugador.classList.toggle("escribiendo", Boolean(evento));
  }

  function reiniciar() {
    paso = 0;
    goles = 0;
    lista.replaceChildren();
    marcador.textContent = "0 – 0";
    estado.textContent = "En juego";
    estado.classList.remove("terminado");
    avanzar();
    avanzar();
  }

  function avanzar() {
    if (paso >= EVENTOS.length) {
      reiniciar();
      return;
    }
    const evento = EVENTOS[paso];
    lista.append(filaEvento(evento));
    if (evento.tipo === "Gol") {
      goles += 1;
      marcador.textContent = `${goles} – 0`;
      marcador.classList.remove("es-gol");
      void marcador.offsetWidth;
      marcador.classList.add("es-gol");
    }
    paso += 1;
    if (paso === EVENTOS.length) {
      estado.textContent = "Finalizado";
      estado.classList.add("terminado");
      mostrarCampos(null);
    } else {
      mostrarCampos(EVENTOS[paso]);
    }
  }

  function correr() {
    clearInterval(temporizador);
    temporizador = setInterval(avanzar, PASO_MS);
  }

  function mostrarFinal() {
    while (paso < EVENTOS.length) avanzar();
  }

  reiniciar();

  if (sinMovimiento) {
    mostrarFinal();
    botonPausa.hidden = true;
    return;
  }

  correr();

  botonPausa.addEventListener("click", () => {
    pausado = !pausado;
    botonPausa.setAttribute("aria-pressed", String(pausado));
    botonPausa.setAttribute("aria-label", pausado ? "Reanudar la animación del acta" : "Pausar la animación del acta");
    if (pausado) clearInterval(temporizador);
    else correr();
  });

  marco.addEventListener("mouseenter", () => {
    if (pausado) return;
    reiniciar();
    correr();
  });
}

const PALABRAS_CLAVE = ["minuto,", "equipo", "jugador,", "cancha,"];

function iniciarFrase(frase) {
  const palabras = frase.textContent.trim().split(/\s+/);
  frase.setAttribute("aria-label", frase.textContent.trim());
  frase.replaceChildren(
    ...palabras.flatMap((texto, i) => {
      const span = document.createElement("span");
      span.className = "palabra";
      if (PALABRAS_CLAVE.includes(texto)) span.classList.add("clave");
      span.textContent = texto;
      span.setAttribute("aria-hidden", "true");
      return i === 0 ? [span] : [" ", span];
    }),
  );
  const spans = [...frase.querySelectorAll(".palabra")];

  if (sinMovimiento) {
    spans.forEach((s) => s.classList.add("encendida"));
    return;
  }

  const seccion = frase.closest("section");
  function actualizar() {
    const caja = seccion.getBoundingClientRect();
    const alto = window.innerHeight;
    const progreso = Math.min(1, Math.max(0, (alto * 0.85 - caja.top) / (caja.height * 0.75)));
    const encendidas = Math.round(progreso * spans.length);
    spans.forEach((s, i) => s.classList.toggle("encendida", i < encendidas));
  }

  let pendiente = false;
  window.addEventListener(
    "scroll",
    () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        actualizar();
      });
    },
    { passive: true },
  );
  actualizar();
}

function enlazarSesion() {
  if (!localStorage.getItem("token")) return;
  for (const enlace of document.querySelectorAll("[data-sesion]")) {
    enlace.href = "usuario/dashboard.html";
    enlace.textContent = "Ir a mi panel";
  }
}

const marco = document.querySelector("[data-acta]");
if (marco) iniciarActa(marco);

const frase = document.querySelector("[data-frase]");
if (frase) iniciarFrase(frase);

enlazarSesion();
