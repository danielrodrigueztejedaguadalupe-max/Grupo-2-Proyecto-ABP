/**
 * PROPÓSITO DE ESTE ARCHIVO: INICIO / COMPOSICIÓN MVC (administración)
 *
 * Punto de entrada que cargan inicio.html y modificar_etapa.html. Crea el Modelo, la Vista
 * y el Controlador y los conecta, igual que en la parte pública del juego.
 */
import { Modelo } from "./modelo.js";
import { Vista } from "./vista.js";
import { Controlador } from "./controlador.js";

// DOMContentLoaded garantiza que la Vista encuentre los elementos del HTML.
document.addEventListener("DOMContentLoaded", () => {
  const controlador = new Controlador(new Modelo(), new Vista());
  controlador.iniciar();
});
