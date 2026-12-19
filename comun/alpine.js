import Alpine from "alpinejs";

window.Alpine = Alpine;

// En el build Vite sube este módulo al <head>, antes que los scripts de cada vista.
// DOMContentLoaded llega después de todos los scripts defer, cuando ya registraron sus componentes.
if (document.readyState === "complete") {
  Alpine.start();
} else {
  document.addEventListener("DOMContentLoaded", () => Alpine.start(), { once: true });
}
