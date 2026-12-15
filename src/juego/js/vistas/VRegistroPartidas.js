// Vista de registro_partidas.html
import { Controlador } from "../controlador.js";
import { iniciarComun, aplicarIdioma } from "./VComun.js";

const RESPUESTAS_POR_PREGUNTA = 4; // la tabla partidas no guarda el total de respuestas, se calcula con este número

const controlador = new Controlador();
const seccion = document.getElementById("section-listar-partidas");

// solo prepara los dos idiomas; el texto lo pone aplicarIdioma al final de listarPartidas
function crearTexto(etiqueta, es, en) {
  const elemento = document.createElement(etiqueta);
  elemento.dataset.es = es;
  elemento.dataset.en = en || es;
  return elemento;
}

// vida_es y vida_en tienen el formato "Categoría: estado; Categoría: estado"
function mostrarVida(contenedor, partida) {
  const vidaEs = partida.vida_es.split("; ");
  const vidaEn = (partida.vida_en ?? partida.vida_es).split("; ");

  vidaEs.forEach((elemento, i) => {
    const [categoriaEs, estadoEs] = elemento.split(": "); // separa "Idioma: Lo domina" en categoría y estado
    const [categoriaEn, estadoEn] = (vidaEn[i] ?? elemento).split(": ");

    const parrafo = document.createElement("p");
    parrafo.append(
      crearTexto("b", `${categoriaEs}:`, `${categoriaEn}:`),
      " ",
      crearTexto("span", estadoEs ?? "", estadoEn)
    );
    contenedor.append(parrafo);
  });
}

// camino_es y camino_en tienen el formato "pregunta: respuesta; pregunta: respuesta"
function mostrarCamino(contenedor, partida) {
  const caminoEs = partida.camino_es.split("; ");
  const caminoEn = (partida.camino_en ?? partida.camino_es).split("; ");

  caminoEs.forEach((paso, i) => {
    const [preguntaEs, respuestaEs] = paso.split(": ");
    const [preguntaEn, respuestaEn] = (caminoEn[i] ?? paso).split(": ");

    const pregunta = crearTexto("p", `"${preguntaEs}"`, `"${preguntaEn}"`);
    pregunta.classList.add("pregunta-camino");
    contenedor.append(pregunta, crearTexto("p", respuestaEs ?? "", respuestaEn));
  });
}

// la tabla solo guarda las bloqueadas (preguntasB y respuestasB); las otras dos se sacan restando al total
function mostrarEstadisticas(tarjeta, partida) {
  const totalPreguntas = partida.camino_es.split("; ").length; // el camino tiene un elemento por pregunta
  const totalRespuestas = totalPreguntas * RESPUESTAS_POR_PREGUNTA;

  tarjeta.querySelector(".resp-disponibles").textContent = totalRespuestas - partida.respuestasB;
  tarjeta.querySelector(".resp-bloqueadas").textContent = partida.respuestasB;
  tarjeta.querySelector(".preg-inclusion").textContent = totalPreguntas - partida.preguntasB;
  tarjeta.querySelector(".preg-limitacion").textContent = partida.preguntasB;
}

// crea la tarjeta de una partida y la devuelve (no la añade a la página)
// partida (la fila de la tabla partidas)
function crearTarjeta(partida) {
  const tarjeta = document.createElement("div");
  tarjeta.classList.add("tarjeta-partida");
  tarjeta.innerHTML = `
    <div class="caja-nombre-estados">
      <h2></h2>
      <div class="cajita-estados"></div>
    </div>
    <div class="div-4-cajitas">
      <div class="cajita-beige-oscuro">
        <div class="cajita-numerito-grande"><p class="resp-disponibles"></p></div>
        <div class="cajita-texto-estadistica">
          <h3 data-es="Respuestas" data-en="Answers"></h3>
          <p data-es="disponibles" data-en="available"></p>
        </div>
      </div>
      <div class="cajita-marron-claro">
        <div class="cajita-numerito-grande"><p class="resp-bloqueadas"></p></div>
        <div class="cajita-texto-estadistica">
          <h3 data-es="Respuestas" data-en="Answers"></h3>
          <p data-es="bloqueadas" data-en="blocked"></p>
        </div>
      </div>
      <div class="cajita-beige-oscuro">
        <div class="cajita-numerito-grande"><p class="preg-inclusion"></p></div>
        <div class="cajita-texto-estadistica">
          <h3 data-es="Preguntas" data-en="Questions"></h3>
          <p data-es="con total inclusión" data-en="fully inclusive"></p>
        </div>
      </div>
      <div class="cajita-marron-claro">
        <div class="cajita-numerito-grande"><p class="preg-limitacion"></p></div>
        <div class="cajita-texto-estadistica">
          <h3 data-es="Preguntas" data-en="Questions"></h3>
          <p data-es="con limitación" data-en="with limitations"></p>
        </div>
      </div>
    </div>
    <div class="cajita-camino">
      <div class="desplegable-camino">
        <button type="button">
          <span data-es="Ver camino" data-en="View path"></span>
          <svg class="icono"><use href="./icons/spline.svg#icon-open-small"></use></svg>
        </button>
      </div>
      <div class="cuadro-camino" hidden></div>
    </div>
  `;

  tarjeta.querySelector("h2").textContent = partida.nombre; // con textContent y no dentro del HTML, porque el nombre lo escribe el jugador
  mostrarVida(tarjeta.querySelector(".cajita-estados"), partida);
  mostrarEstadisticas(tarjeta, partida);
  mostrarCamino(tarjeta.querySelector(".cuadro-camino"), partida);
  return tarjeta;
}

// abre o cierra el camino de una tarjeta y cambia la flecha
function alternarCamino(boton) {
  const cuadro = boton.closest(".cajita-camino").querySelector(".cuadro-camino");
  cuadro.hidden = !cuadro.hidden;

  const icono = cuadro.hidden ? "icon-open-small" : "icon-close-small";
  boton.querySelector("use").setAttribute("href", `./icons/spline.svg#${icono}`);
}

async function listarPartidas() {
  try {
    const partidas = await controlador.obtenerPartidas();

    if (partidas.length === 0) seccion.append(crearTexto("p", "Todavía no hay partidas registradas.", "There are no registered games yet."));
    else seccion.append(...partidas.map(crearTarjeta));
  } catch (error) {
    console.error("No se pudieron cargar las partidas:", error);
    seccion.append(crearTexto("p", "No se han podido cargar las partidas.", "The games could not be loaded."));
  }

  aplicarIdioma(controlador.obtenerIdioma());
}

// un solo listener para todos los botones "Ver camino" (delegación de eventos)
seccion.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".desplegable-camino button"); // el clic puede caer en el texto o en la flecha, closest busca el botón
  if (boton) alternarCamino(boton);
});

iniciarComun();
listarPartidas();
