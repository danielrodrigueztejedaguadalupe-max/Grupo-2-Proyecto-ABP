import { Controlador } from "../controlador.js";
import { iniciarComun } from "./VComun.js";

const controlador = new Controlador();
const contenedorCamino = document.getElementById("your-way");
const tituloCamino = contenedorCamino.querySelector("h1");

let datos = null;

function ponerTexto(elemento, es, en) {
  elemento.dataset.es = es;
  elemento.dataset.en = en || es;
  elemento.textContent = elemento.dataset[document.documentElement.lang];
}

function crearPaso(paso) {
  const pregunta = datos.preguntas.find((p) => p.id === paso.idPregunta);
  if (!pregunta) return [];

  const respuesta = pregunta.respuestas.find((r) => r.numRespuesta === paso.numRespuesta);

  const h3 = document.createElement("h3");
  const cursiva = document.createElement("i");
  ponerTexto(cursiva, `"${pregunta.texto_es}"`, `"${pregunta.texto_en || pregunta.texto_es}"`);
  h3.append(cursiva);

  const parrafo = document.createElement("p");
  if (respuesta) ponerTexto(parrafo, respuesta.texto_es, respuesta.texto_en);

  return [h3, parrafo];
}

function mostrarEstadisticas() {
  const estadisticas = controlador.obtenerEstadisticas();
  if (!estadisticas) return;

  document.getElementById("resp-disponibles").textContent = estadisticas.totalRespuestas - estadisticas.cRespBloq;
  document.getElementById("resp-bloqueadas").textContent = estadisticas.cRespBloq;
  document.getElementById("preg-inclusion").textContent = estadisticas.cPregInclusionTotal;
  document.getElementById("preg-limitacion").textContent = estadisticas.totalPreguntas - estadisticas.cPregInclusionTotal;
}

async function mostrarCamino() {
  try {
    datos = await controlador.obtenerProgreso();
    const partida = controlador.obtenerPartida();
    contenedorCamino.replaceChildren(tituloCamino, ...partida.camino.flatMap(crearPaso));
  } catch (error) {
    console.error("No se pudo cargar el camino:", error);
    const parrafo = document.createElement("p");
    ponerTexto(parrafo, error.message, "Your path could not be loaded.");
    contenedorCamino.replaceChildren(tituloCamino, parrafo);
  }
}

iniciarComun();
mostrarEstadisticas();
mostrarCamino();

history.pushState(null, "", window.location.href);

window.addEventListener("popstate", () => {
  window.location.href = "./index.html";
});
