import { Controlador } from "../controlador.js";
import { iniciarComun, comprobarJuego, mostrarPagina, TEXTOS_ESTADOS } from "./VComun.js";

const controlador = new Controlador();
const contenedorVida = document.getElementById("contenedor-texto-vida");

let vidaActual = null; // se guarda para volver a pintarla al cambiar de idioma

function crearParrafo(texto) {
  const parrafo = document.createElement("p");
  parrafo.dataset.es = texto.es;
  parrafo.dataset.en = texto.en;
  parrafo.textContent = document.documentElement.lang === "en" ? texto.en : texto.es;
  return parrafo;
}

function mostrarVida(vida) {
  contenedorVida.replaceChildren(...vida.map((estado) =>
    crearParrafo(TEXTOS_ESTADOS[estado.codigo] ?? { es: estado.codigo, en: estado.codigo }) // si un estado no tiene texto se muestra su codigo
  ));
}

// muestra un mensaje en lugar de la vida y esconde el botón y la imagen para que no se pueda seguir
function mostrarAviso(texto) {
  contenedorVida.replaceChildren(crearParrafo(texto));
  const botonComenzar = document.querySelector("#section-descripcion button");
  if (botonComenzar) botonComenzar.hidden = true;
  const camino = document.getElementById("contenedor-imagen-camino");
  if (camino) camino.hidden = true;
}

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

document.addEventListener("idioma-cambiado", () => {
  if (vidaActual) mostrarVida(vidaActual);
});

iniciarComun();
await comprobarJuego();
await cargarVida();
mostrarPagina();