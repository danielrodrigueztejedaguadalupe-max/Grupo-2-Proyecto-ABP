// Vista de index.html
import { Controlador } from "../controlador.js";
import { iniciarComun } from "./VComun.js";

const controlador = new Controlador();
const input = document.getElementById("input-nombre-partida");
const boton = document.getElementById("btn-lanzar-dado");
let nombreCensurado = false;

iniciarComun();

// Censura mientras se escribe
input.addEventListener("input", () => {
  const limpio = controlador.censurarNombre(input.value);
  if (limpio !== input.value) {
    nombreCensurado = true;
    input.value = limpio;
  } else if (!input.value.trim()) {
    nombreCensurado = false;
  }
});

boton.addEventListener("click", () => {
  const nombre = input.value.trim();

  if (!nombre) {
    alert("Por favor, escribe un nombre para la partida antes de lanzar el dado.");
    input.focus();
    return;
  }

  if (nombreCensurado) {
    alert("El nombre contenía una palabra censurada. Borra el nombre y escribe otro para continuar.");
    input.focus();
    return;
  }

  window.location.href = "./vida_generada.html?nombre=" + encodeURIComponent(nombre);
});