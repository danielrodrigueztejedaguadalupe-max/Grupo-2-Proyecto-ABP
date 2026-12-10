import { Controlador } from "../controlador.js";
import { iniciarComun, TEXTOS_ESTADOS } from "./VComun.js";

const controlador = new Controlador();
const contenedorVida = document.getElementById("contenedor-texto-vida");

let vidaActual = null;

/* Crear párrafo bilingüe */
function crearParrafo(texto) {
  const parrafo = document.createElement("p");
  parrafo.dataset.es = texto.es;
  parrafo.dataset.en = texto.en;
  parrafo.textContent = document.documentElement.lang === "en" ? texto.en : texto.es;
  return parrafo;
}

/* Mostrar la vida generada */
function mostrarVida(vida) {
  contenedorVida.replaceChildren(...vida.map((estado) =>
    crearParrafo(TEXTOS_ESTADOS[estado.codigo] ?? { es: estado.codigo, en: estado.codigo })
  ));
}

/* Mostrar aviso y ocultar botón/imagen */
function mostrarAviso(texto) {
  contenedorVida.replaceChildren(crearParrafo(texto));
  const botonComenzar = document.querySelector("#section-descripcion button");
  if (botonComenzar) botonComenzar.hidden = true;
  const camino = document.getElementById("contenedor-imagen-camino");
  if (camino) camino.hidden = true;
}

/* Cargar vida al iniciar */
async function cargarVida() {
  try {
    const vida = await controlador.generarVida();

    if (vida === null) {
      mostrarAviso({
        es: "El juego no está disponible porque todavía no está en producción.",
        en: "The game is not in production yet. Please try again later.",
      });
      return;
    }

    vidaActual = vida;
    mostrarVida(vida);

    const nombre = new URLSearchParams(window.location.search).get("nombre") ?? "Anónimo";
    controlador.crearPartida(nombre, vida);

    document.querySelector("#section-descripcion button").addEventListener("click", () => {
      window.location.href = "./preguntas.html";
    });
  } catch (error) {
    console.error("No se pudo generar la vida:", error);
    mostrarAviso({
      es: "No se ha podido generar tu vida. Inténtalo de nuevo más adelante.",
      en: "Your life could not be generated. Please try again later.",
    });
  }
}

/* Listener de cambio de idioma */
document.addEventListener("idioma-cambiado", () => {
  if (vidaActual) mostrarVida(vidaActual);
});

/* Inicialización */
iniciarComun();
cargarVida();