// Vista de inicio.html: interruptor "En producción"
import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js"; // importa el diálogo de aviso (sustituye al alert)

const controlador = new Controlador();
const boton = document.getElementById("boton-poner-produccion");
let produccion = false;
let sinTraducir = null; // null = no se ha podido comprobar

// true = ON, false = OFF, null = desconocido
function mostrarProduccion(estado) {
  boton.classList.toggle("encendido", estado === true);
  boton.setAttribute("aria-pressed", String(estado === true));
  boton.querySelector(".estado").textContent = estado === null ? "?" : estado ? "ON" : "OFF";
}

function actualizarBloqueo() {
  boton.disabled = !controlador.puedeCambiarProduccion(produccion, sinTraducir);
}

async function cargarProduccion() {
  try {
    produccion = await controlador.obtenerProduccion();
    mostrarProduccion(produccion);
    sinTraducir = await controlador.contarSinTraducir();
    actualizarBloqueo();
  } catch (error) {
    console.error("No se pudo leer el estado de producción:", error);
    mostrarProduccion(null);
  }
}

boton.addEventListener("click", async () => {
  boton.disabled = true; // que no se pulse dos veces
  try {
    produccion = await controlador.cambiarProduccion(!produccion);
    mostrarProduccion(produccion);
  } catch (error) {
    console.error("No se pudo cambiar el estado de producción:", error);
    await mostrarAviso("No se pudo cambiar", "No se ha podido cambiar el estado de producción. Inténtalo más tarde."); // diálogo en lugar de alert
  }
  actualizarBloqueo();
});

cargarProduccion();