// Vista de inicio.html: interruptor "En producción"
import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js"; // importa el diálogo de aviso (sustituye al alert)

const controlador = new Controlador();
const boton = document.getElementById("boton-poner-produccion");
const seccion = document.getElementById("section-advertencias-inicio");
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

function pintarMensaje(mensaje) {
  const icono = mensaje.tipo === "correcto" ? "icon-check" : "icon-warning";
  const item = document.createElement("div");
  item.classList.add("advertencia-mensaje");
  item.innerHTML = `
    <svg class="icono"><use href="./icons/spline.svg#${icono}"></use></svg>
    <p></p>
  `;
  if (mensaje.tipo === "traduccion") {
    item.innerHTML += `<a href="./listado_etapas.html"><button type="button">Completar traducción</button></a>`;
  }
  item.querySelector("p").textContent = mensaje.texto;
  seccion.append(item);
}

async function cargarMensajes() {
  try {
    const mensajes = await controlador.obtenerMensajes();
    mensajes.forEach(pintarMensaje);
  } catch (error) {
    console.error("No se pudieron cargar los mensajes:", error);
    pintarMensaje({ tipo: "error", texto: "No se han podido comprobar los mensajes de mantenimiento" });
  }
}

cargarProduccion();
cargarMensajes();