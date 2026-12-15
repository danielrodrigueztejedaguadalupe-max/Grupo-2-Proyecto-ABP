import { Controlador } from "../controlador.js";
import { iniciarComun, TEXTOS_VIDA } from "./VComun.js";

const controlador = new Controlador();
const contenedorCamino = document.getElementById("your-way");
const tituloCamino = contenedorCamino.querySelector("h1");

let datos = null;

function ponerTexto(elemento, es, en) {
  elemento.dataset.es = es;
  elemento.dataset.en = en || es;
  elemento.textContent = elemento.dataset[document.documentElement.lang];
}

// devuelve la pregunta y la respuesta elegida como elementos para añadir a la página
// paso (idPregunta y numRespuesta, lo que se guarda al contestar)
function crearPaso(paso) {
  const pregunta = datos.preguntas.find((p) => p.id === paso.idPregunta);
  if (!pregunta) return []; // flatMap ignora las listas vacías, así que esa pregunta no se pinta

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

// monta el texto de la vida: "Origen cultural: En desarrollo; Idioma: Lo domina; ..."
function crearTextoVida(partida, idioma) {
  return Object.keys(TEXTOS_VIDA)
    .filter((codigo) => partida.vida.some((estado) => estado.codigo === codigo))
    .map((codigo) => TEXTOS_VIDA[codigo][idioma])
    .join("; ");
}

// "; " y ": " son los separadores del texto guardado, así que no pueden aparecer dentro de una pregunta o respuesta
function limpiarTexto(texto) {
  return texto.replaceAll("; ", ", ").replaceAll(": ", ", ");
}

// monta el texto del camino: "pregunta: respuesta elegida; pregunta: respuesta elegida; ..."
function crearTextoCamino(partida, idioma) {
  return partida.camino.flatMap((paso) => {
    const pregunta = datos.preguntas.find((p) => p.id === paso.idPregunta);
    const respuesta = pregunta?.respuestas.find((r) => r.numRespuesta === paso.numRespuesta);
    if (!respuesta) return [];

    const textoPregunta = pregunta[`texto_${idioma}`] || pregunta.texto_es;
    const textoRespuesta = respuesta[`texto_${idioma}`] || respuesta.texto_es;
    return [`${limpiarTexto(textoPregunta)}: ${limpiarTexto(textoRespuesta)}`];
  }).join("; ");
}

// guarda la partida en la BD una sola vez, cuando está terminada
async function guardarPartida() {
  const partida = controlador.obtenerPartida();
  if (partida.guardada || partida.camino.length === 0 || partida.indice < datos.totalPreguntas) return; // ya guardada, vacía o sin terminar

  try {
    await controlador.registrarPartida({
      nombre: partida.nombre,
      preguntasB: datos.totalPreguntas - datos.cPregInclusionTotal, // preguntas con alguna respuesta bloqueada
      respuestasB: datos.cRespBloq,
      vida_es: crearTextoVida(partida, "es"),
      vida_en: crearTextoVida(partida, "en"),
      camino_es: crearTextoCamino(partida, "es"),
      camino_en: crearTextoCamino(partida, "en"),
    });
  } catch (error) {
    console.error("No se pudo guardar la partida:", error);
  }
}

async function mostrarCamino() {
  try {
    datos = await controlador.obtenerProgreso();
    const partida = controlador.obtenerPartida();
    contenedorCamino.replaceChildren(tituloCamino, ...partida.camino.flatMap(crearPaso));
    await guardarPartida();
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

// añade una entrada al historial para que el botón atrás del navegador lleve al inicio y no a las preguntas
history.pushState(null, "", window.location.href);

window.addEventListener("popstate", () => {
  window.location.href = "./index.html";
});
