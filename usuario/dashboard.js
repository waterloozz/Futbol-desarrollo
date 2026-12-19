// Componente Alpine del dashboard. Los datos vienen de obtenerResumen() (comun/api.js).

document.addEventListener("alpine:init", () => {
  Alpine.data("dashboard", () => ({
    estado: "cargando", // "cargando" | "listo" | "error"
    resumen: null,
    mensajeError: "",

    // Los indicadores como lista, para que el HTML los dibuje con un x-for
    get indicadores() {
      const r = this.resumen;
      return [
        { id: "total", etiqueta: "Partidos totales", valor: r.totalPartidos, color: "bg-tinta" },
        { id: "programados", etiqueta: "Programados", valor: r.programados, color: "bg-cancha-500" },
        { id: "finalizados", etiqueta: "Finalizados", valor: r.finalizados, color: "bg-slate-400" },
        { id: "tarjetas", etiqueta: "Tarjetas", valor: r.tarjetas, color: "bg-amarilla" },
      ];
    },

    init() {
      // Sin acceso la página ya va saliendo (ver comun/sesion.js): no se piden datos
      if (redirigiendo) return;
      this.cargar();
    },

    // También la usa el botón "Reintentar"
    async cargar() {
      this.estado = "cargando";
      this.mensajeError = "";
      const respuesta = await obtenerResumen();

      if (respuesta.ok) {
        this.resumen = respuesta.datos;
        this.estado = "listo";
      } else {
        this.mensajeError = respuesta.error;
        this.estado = "error";
      }
    },

    // El T00:00 evita que la fecha se lea como UTC y aparezca el día anterior
    dia(fecha) {
      return new Date(`${fecha}T00:00`).toLocaleDateString("es-CL", { day: "2-digit" });
    },

    mes(fecha) {
      return new Date(`${fecha}T00:00`).toLocaleDateString("es-CL", { month: "short" }).replace(".", "");
    },
  }));
});
