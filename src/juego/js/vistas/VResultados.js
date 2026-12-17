import { Controlador } from "../controlador.js";
import { iniciarComun, comprobarJuego, mostrarPagina, CODIGO_CATEGORIAS_EXTENDIDO, CODIGO_ESTADOS_EXTENDIDO } from "./VComun.js";
const controlador = new Controlador();
const contenedorCamino = document.getElementById("your-way");
const tituloCamino = contenedorCamino.querySelector("h1");

let datos = null;

/////////////////////////////// MÉTODOS PARA LA PREPARACIÓN VISUAL \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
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

/////////////////////////////// MÉTODOS PARA INSERTAR EN BBDD \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
function obtenerNombre(){ // Prepara el nombre
  const partida = controlador.obtenerPartida();
  return partida.nombre;
}

// "; " y ": " son los separadores del texto guardado, así que no pueden aparecer dentro de una pregunta o respuesta
function limpiarTexto(texto) {
  return texto.replaceAll("; ", ", ").replaceAll(": ", ", ");
}

function obtenerCamino() { // Prepara el camino textual en español e inglés
  const partida = controlador.obtenerPartida();
  let camino_es = "";
  let camino_en = "";

  partida.camino.forEach((paso) => {
    const pregunta = datos.preguntas.find((p) => p.id === paso.idPregunta);
    const respuesta = pregunta?.respuestas.find((r) => r.numRespuesta === paso.numRespuesta);
    if (!respuesta) return;

    camino_es += `${limpiarTexto(pregunta.texto_es)}: ${limpiarTexto(respuesta.texto_es)}; `;
    camino_en += `${limpiarTexto(pregunta.texto_en ?? pregunta.texto_es)}: ${limpiarTexto(respuesta.texto_en ?? respuesta.texto_es)}; `;
  });

  return [camino_es.trim(), camino_en.trim()];
}

async function obtenerVida() { // Prepara la vida en español e inglés
  const partida = controlador.obtenerPartida();
  const categorias = await controlador.obtenerCategorias();
  let vida_es = "";
  let vida_en = "";

  partida.vida.forEach((estado) => {
    // buscar la categoría que contiene este estado
    const categoria = categorias.find((c) => c.estados.some((e) => e.id === estado.id));
    const cat = CODIGO_CATEGORIAS_EXTENDIDO[categoria?.codigo];
    const est = CODIGO_ESTADOS_EXTENDIDO[estado.codigo];
    // la interrogación solitaria ?. es para que devuelva undefined en vez de un error, y tras el ?? hacemos que sea una cadena vacía en su lugar
    vida_es += `${cat?.es ?? ""}${est?.es ?? estado.codigo}; `;
    vida_en += `${cat?.en ?? ""}${est?.en ?? estado.codigo}; `;
  });

  return [vida_es.trim(), vida_en.trim()];
}

function obtenerEstadisticas(){ // Prepara las estadísticas
  const estadisticas = controlador.obtenerEstadisticas();
  let respuestasB = estadisticas.cRespBloq;
  let preguntasB = estadisticas.totalPreguntas - estadisticas.cPregInclusionTotal;
  return [preguntasB,respuestasB];
}

async function guardarPartida(){
  if (!datos) return;
  if (controlador.obtenerPartida().guardado) return; // no hacer nada si ya se guardó
  if (controlador.obtenerPartida().indice < datos.totalPreguntas) return; // no guardar si la partida está sin terminar
  const datosPartida = {};
  datosPartida["nombre"] = obtenerNombre();
  datosPartida["estadisticas"] = obtenerEstadisticas();
  // datosPartida["estadisticas"][0] son las preguntas, y datosPartida["estadisticas"][1] son las respuestas
  datosPartida["vida"] = await obtenerVida();
  // datosPartida["vida"][0] es el texto en español, y datosPartida["vida"][1] es en inglés 
  datosPartida["camino"] = obtenerCamino();
  /* 
    datosPartida["camino"][0] son los textos de las preguntas y respuestas en español,
    datosPartida["camino"][1] son los textos de las preguntas y respuesta en inglés
  */
  const resultado = await controlador.guardarPartida(datosPartida);
  if (resultado?.ok) controlador.marcarPartidaGuardada();
}

/////////////////////////////// FLUJO DE RESULTADOS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
iniciarComun();
await comprobarJuego();
mostrarEstadisticas();
await mostrarCamino();
mostrarPagina();
try{
  await guardarPartida();
}
catch(e){
  console.error("No se pudo guardar la partida:", e);
}

// añade una entrada al historial para que el botón atrás del navegador lleve al inicio y no a las preguntas
history.pushState(null, "", window.location.href);

window.addEventListener("popstate", () => {
  window.location.href = "./index.html";
});