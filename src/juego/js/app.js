/*
  Es una especie de index.js?

 * ESTO LO QUE HACE ES: INICIO / COMPOSICIÓN MVC
 *
 * Es el punto de entrada que referencia el HTML. Crea los tres componentes y
 * los conecta: Modelo contiene datos, Vista contiene interacción con el DOM y
 * Controlador coordina el trabajo. Solo se crea una instancia por página.
 */
import { Modelo } from "./modelo.js";
import { Vista } from "./vista.js";
import { Controlador } from "./controlador.js";

// DOMContentLoaded garantiza que la Vista encuentre los elementos del HTML.
document.addEventListener("DOMContentLoaded", () => {
  // 1. Crear las piezas sin acoplar entre sí el Modelo y la Vista.
  const modelo = new Modelo();
  const vista = new Vista();

  // 2. Inyectar las dos dependencias en el Controlador (inyección de dependencias).
  const controlador = new Controlador(modelo, vista);

  // 3. Preparar filtro, eventos y preferencias iniciales.
  controlador.iniciar();
});
