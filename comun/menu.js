const LINKS_MENU = [
  { texto: "Inicio", href: "../usuario/dashboard.html" },
  { texto: "Partidos", href: "../usuario/partidos.html" },
  { texto: "Perfil", href: "../usuario/perfil.html" },
  { texto: "Usuarios", href: "../admin/usuarios.html", soloAdmin: true },
];

const MARCA = `
  <span class="relative inline-block h-6 w-5" aria-hidden="true">
    <span class="absolute left-0 top-0 h-5 w-3.5 -rotate-12 rounded-[3px] bg-amarilla"></span>
    <span class="absolute bottom-0 right-0 h-5 w-3.5 rotate-6 rounded-[3px] bg-roja"></span>
  </span>`;

const HTML_MENU = `
  <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-3 sm:px-6">
    <a href="../usuario/dashboard.html" class="flex min-h-11 items-center gap-2.5 rounded-md font-display text-lg font-bold tracking-tight">
      ${MARCA}
      <span>Acta Digital</span>
    </a>

    <button
      type="button"
      class="grid size-11 place-items-center rounded-md hover:bg-white/10 md:hidden"
      @click="abierto = !abierto"
      :aria-expanded="abierto.toString()"
      aria-controls="menu-principal"
      :aria-label="abierto ? 'Cerrar menú' : 'Abrir menú'"
    >
      <svg x-show="!abierto" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
      </svg>
      <svg x-show="abierto" x-cloak class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>

    <nav
      id="menu-principal"
      aria-label="Menú principal"
      class="w-full md:w-auto"
      :class="abierto ? 'block' : 'hidden md:block'"
      x-cloak
    >
      <ul class="flex flex-col gap-1 pb-3 pt-2 md:flex-row md:items-center md:pb-0 md:pt-0">
        <template x-for="link in linksVisibles" :key="link.href">
          <li>
            <a
              :href="link.href"
              x-text="link.texto"
              :aria-current="esActual(link) ? 'page' : null"
              class="flex min-h-11 items-center rounded-md px-3.5 text-sm font-medium"
              :class="esActual(link) ? 'bg-white text-cancha-900' : 'text-white/80 hover:bg-white/10 hover:text-white'"
            ></a>
          </li>
        </template>
        <li class="md:ml-3 md:border-l md:border-white/15 md:pl-3">
          <button
            type="button"
            @click="cerrarSesion()"
            class="flex min-h-11 w-full items-center rounded-md px-3.5 text-left text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
          >Cerrar sesión</button>
        </li>
      </ul>
    </nav>
  </div>
`;

const contenedorMenu = document.getElementById("menu-comun");
if (contenedorMenu) {
  contenedorMenu.className = "sticky top-0 z-30 bg-cancha-950 text-white";
  contenedorMenu.setAttribute("x-data", "menu");
  contenedorMenu.setAttribute("@click.outside", "abierto = false");
  contenedorMenu.setAttribute("@keydown.escape.window", "abierto = false");
  contenedorMenu.innerHTML = HTML_MENU;
}

document.addEventListener("alpine:init", () => {
  Alpine.data("menu", () => ({
    abierto: false,
    rol: localStorage.getItem("rol"),

    get linksVisibles() {
      return LINKS_MENU.filter((link) => !link.soloAdmin || this.rol === "admin");
    },


    esActual(link) {
      // [IA] inicio · ia/2026-11-04_cbenavidesp_carpetas-y-limpieza.md
      return window.location.pathname.split("/").pop() === link.href.split("/").pop();
      // [IA] fin
    },

    async cerrarSesion() {
      await terminarSesion();
      window.location.replace("../login/index.html");
    },
  }));
});
