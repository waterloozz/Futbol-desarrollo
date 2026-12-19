// [IA] inicio · ia/2026-11-03_josefasolis1-hue_crud-partidos.md

document.addEventListener("alpine:init", () => {
  const LIMITE_POR_PAGINA = 12;

  const formVacio = () => ({
    id: null,
    local: "",
    visitante: "",
    fecha: "",
    hora: "",
    cancha: "",
    estado: "programado",
    golesLocal: null,
    golesVisitante: null,
    amarillas: 0,
    rojas: 0,
    observaciones: "",
  });

  const erroresVacios = () => ({
    local: "",
    visitante: "",
    fecha: "",
    hora: "",
    cancha: "",
  });

  const notificarSiExiste = (mensaje, tipo) => {
    if (typeof notificar === "function") notificar(mensaje, tipo);
  };

  Alpine.data("gestorPartidos", () => ({
    estado: "cargando",
    mensajeError: "",
    partidos: [],
    meta: { pagina: 1, limite: LIMITE_POR_PAGINA, total: 0, paginas: 1 },
    pagina: 1,
    solicitudActual: 0,
    temporizador: null,

    rol: localStorage.getItem("rol"),
    usuarioId: Number(localStorage.getItem("usuarioId")),

    busqueda: "",
    filtroEstado: "todos",
    orden: "recientes",

    modalFormulario: false,
    modoEdicion: false,
    guardando: false,
    form: formVacio(),
    errores: erroresVacios(),

    modalDetalle: false,
    partidoSeleccionado: null,
    nuevoAcontecimiento: {
      minuto: "",
      equipo: "",
      jugador: "",
      tipo: "Gol",
    },

    equiposDisponibles: [],
    canchasDisponibles: [],

    init() {
      if (typeof redirigiendo !== "undefined" && redirigiendo) return;
      this.$watch("busqueda", () => this.volverAlPrincipio(300));
      this.$watch("filtroEstado", () => this.volverAlPrincipio(0));
      this.$watch("orden", () => this.volverAlPrincipio(0));
      this.cargarEquipos();
      this.cargar();
    },

    volverAlPrincipio(espera) {
      clearTimeout(this.temporizador);
      this.temporizador = setTimeout(() => {
        this.pagina = 1;
        this.cargar();
      }, espera);
    },

    async cargarEquipos() {
      const respuesta = await obtenerEquipos();
      if (!respuesta.ok) return;
      this.equiposDisponibles = respuesta.datos.map((e) => e.nombre);
      this.canchasDisponibles = [...new Set(respuesta.datos.map((e) => e.estadio).filter(Boolean))];
    },

    async cargar() {
      const solicitud = ++this.solicitudActual;
      this.estado = "cargando";
      this.mensajeError = "";
      const respuesta = await obtenerPartidos({
        busqueda: this.busqueda.trim(),
        estado: this.filtroEstado === "todos" ? "" : this.filtroEstado,
        orden: this.orden,
        pagina: this.pagina,
        limite: LIMITE_POR_PAGINA,
      });
      if (solicitud !== this.solicitudActual) return;

      if (!respuesta.ok) {
        this.mensajeError = respuesta.error || "No se pudieron cargar los partidos.";
        this.estado = "error";
        return;
      }
      if (respuesta.datos.length === 0 && this.pagina > respuesta.meta.paginas) {
        this.pagina = respuesta.meta.paginas;
        return this.cargar();
      }
      this.partidos = respuesta.datos;
      this.meta = respuesta.meta;
      this.estado = "listo";
    },

    irAPagina(numero) {
      if (numero < 1 || numero > this.meta.paginas || numero === this.pagina) return;
      this.pagina = numero;
      this.cargar();
    },

    limpiarFiltros() {
      this.busqueda = "";
      this.filtroEstado = "todos";
    },

    puedeEditar(partido) {
      return Boolean(partido) && (this.rol === "admin" || partido.arbitroId === this.usuarioId);
    },

    abrirCrear() {
      this.modoEdicion = false;
      this.form = formVacio();
      this.errores = erroresVacios();
      this.modalFormulario = true;
      // [IA] inicio · ia/2026-11-12_josefasolis1-hue_correcciones-partidos.md
      this.$nextTick(() => document.getElementById("fLocal")?.focus());
      // [IA] fin
    },

    abrirEditar(partido) {
      this.modoEdicion = true;
      this.form = {
        id: partido.id,
        local: partido.local,
        visitante: partido.visitante,
        fecha: partido.fecha,
        hora: partido.hora,
        cancha: partido.cancha,
        estado: partido.estado,
        golesLocal: partido.golesLocal,
        golesVisitante: partido.golesVisitante,
        amarillas: partido.amarillas || 0,
        rojas: partido.rojas || 0,
        observaciones: partido.observaciones || "",
      };
      this.errores = erroresVacios();
      this.modalFormulario = true;
      // [IA] inicio · ia/2026-11-12_josefasolis1-hue_correcciones-partidos.md
      this.$nextTick(() => document.getElementById("fLocal")?.focus());
      // [IA] fin
    },

    cerrarModalFormulario() {
      this.modalFormulario = false;
      this.form = formVacio();
      this.errores = erroresVacios();
    },

    validar() {
      this.errores = erroresVacios();
      let esValido = true;

      if (!this.form.local) {
        this.errores.local = "Selecciona el equipo local.";
        esValido = false;
      }
      if (!this.form.visitante) {
        this.errores.visitante = "Selecciona el equipo visitante.";
        esValido = false;
      }
      if (this.form.local && this.form.visitante && this.form.local === this.form.visitante) {
        this.errores.visitante = "El equipo local y el visitante no pueden ser el mismo.";
        esValido = false;
      }
      if (!this.form.fecha) {
        this.errores.fecha = "Selecciona la fecha del encuentro.";
        esValido = false;
      }
      if (!this.form.hora) {
        this.errores.hora = "Ingresa la hora del encuentro.";
        esValido = false;
      }
      if (!this.form.cancha) {
        this.errores.cancha = "Ingresa o selecciona el estadio.";
        esValido = false;
      }

      return esValido;
    },

    async guardar() {
      if (!this.validar()) {
        notificarSiExiste("Revisa los campos marcados en el formulario.", "error");
        return;
      }

      this.guardando = true;
      const { id, ...datos } = this.form;
      const respuesta = this.modoEdicion ? await actualizarPartido(id, datos) : await crearPartido(datos);
      this.guardando = false;

      if (!respuesta.ok) {
        if (respuesta.errores) Object.assign(this.errores, respuesta.errores);
        notificarSiExiste(respuesta.error, "error");
        return;
      }

      this.cerrarModalFormulario();
      notificarSiExiste(
        this.modoEdicion ? "Partido actualizado correctamente." : "Partido programado con éxito.",
        "exito",
      );
      if (!this.modoEdicion) this.pagina = 1;
      await this.cargar();
    },

    solicitarEliminacion(partido) {
      if (typeof pedirConfirmacion === "function") {
        pedirConfirmacion({
          titulo: "¿Eliminar partido?",
          mensaje: `¿Confirmas la eliminación del partido entre ${partido.local} y ${partido.visitante}?`,
          textoConfirmar: "Eliminar",
          alConfirmar: () => this.eliminar(partido.id),
        });
      } else {
        if (confirm(`¿Eliminar partido ${partido.local} vs ${partido.visitante}?`)) {
          this.eliminar(partido.id);
        }
      }
    },

    async eliminar(id) {
      const respuesta = await eliminarPartido(id);
      if (!respuesta.ok) {
        notificarSiExiste(respuesta.error || "No se pudo eliminar el partido.", "error");
        return;
      }
      notificarSiExiste("Partido eliminado correctamente.", "exito");
      await this.cargar();
    },

    abrirDetalle(partido) {
      this.partidoSeleccionado = JSON.parse(JSON.stringify(partido));
      if (!this.partidoSeleccionado.acontecimientos) {
        this.partidoSeleccionado.acontecimientos = [];
      }
      this.nuevoAcontecimiento = {
        minuto: "",
        equipo: partido.local,
        jugador: "",
        tipo: "Gol",
      };
      this.modalDetalle = true;
    },

    cerrarDetalle() {
      this.modalDetalle = false;
      this.partidoSeleccionado = null;
    },

    async refrescarPartido(id) {
      const respuesta = await obtenerPartido(id);
      if (!respuesta.ok) {
        notificarSiExiste(respuesta.error, "error");
        return;
      }
      this.partidoSeleccionado = respuesta.datos;
      const indice = this.partidos.findIndex((p) => p.id === id);
      if (indice !== -1) this.partidos[indice] = respuesta.datos;
    },

    async agregarAcontecimiento() {
      const p = this.partidoSeleccionado;
      const ac = this.nuevoAcontecimiento;
      if (!ac.minuto || !ac.jugador.trim()) {
        notificarSiExiste("Ingresa minuto y jugador del acontecimiento.", "error");
        return;
      }

      const respuesta = await registrarAcontecimiento(p.id, {
        minuto: Number(ac.minuto),
        equipo: ac.equipo,
        jugador: ac.jugador.trim(),
        tipo: ac.tipo,
      });
      if (!respuesta.ok) {
        const detalle = respuesta.errores ? Object.values(respuesta.errores)[0] : respuesta.error;
        notificarSiExiste(detalle, "error");
        return;
      }

      await this.refrescarPartido(p.id);
      this.nuevoAcontecimiento = {
        minuto: "",
        equipo: p.local,
        jugador: "",
        tipo: "Gol",
      };
      notificarSiExiste("Acontecimiento registrado en el acta.", "exito");
    },

    async eliminarAcontecimiento(acId) {
      const p = this.partidoSeleccionado;
      const respuesta = await borrarAcontecimiento(p.id, acId);
      if (!respuesta.ok) {
        notificarSiExiste(respuesta.error, "error");
        return;
      }
      await this.refrescarPartido(p.id);
      notificarSiExiste("Acontecimiento eliminado del acta.", "exito");
    },

    formatearFecha(fecha) {
      if (!fecha) return "";
      return new Date(`${fecha}T00:00`).toLocaleDateString("es-CL", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    },
  }));
});
// [IA] fin
