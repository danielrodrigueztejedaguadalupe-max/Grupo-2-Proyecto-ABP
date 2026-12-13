// Vista de index.html
import { Controlador } from "../controlador.js";
import { iniciarComun } from "./VComun.js";

const controlador = new Controlador();
const input = document.getElementById("input-nombre-partida");
const boton = document.getElementById("btn-lanzar-dado");
const dialogoAviso = document.getElementById("dlg-aviso");
const textoAviso = document.getElementById("texto-aviso");
let nombreCensurado = false;

/* Inicializar lo común (idioma, lente, menú) */
iniciarComun();

/* Mostrar aviso en el diálogo */
function mostrarAviso(mensajeEs, mensajeEn) {
  textoAviso.dataset.es = mensajeEs;
  textoAviso.dataset.en = mensajeEn;

  const idiomaActual = document.documentElement.lang;
  textoAviso.textContent = idiomaActual === "en" ? mensajeEn : mensajeEs;

  dialogoAviso.showModal();
}

/* Censurar mientras se escribe */
input.addEventListener("input", () => {
  const limpio = controlador.censurarNombre(input.value);
  if (limpio !== input.value) {
    nombreCensurado = true;
    input.value = limpio;
  } else if (!input.value.trim()) {
    nombreCensurado = false;
  }
});

/* Lanzar el dado */
boton.addEventListener("click", () => {
  const nombre = input.value.trim();

  if (!nombre) {
    mostrarAviso(
      "Por favor, escribe un nombre para la partida antes de lanzar el dado.",
      "Please, enter a name for the game before rolling the dice."
    );
    input.focus();
    return;
  }

  if (nombreCensurado) {
    mostrarAviso(
      "El nombre contenía una palabra censurada. Borra el nombre y escribe otro para continuar.",
      "The name contained a censored word. Please remove it and write another one to continue."
    );
    input.focus();
    return;
  }

  window.location.href = "./vida_generada.html?nombre=" + encodeURIComponent(nombre);
});