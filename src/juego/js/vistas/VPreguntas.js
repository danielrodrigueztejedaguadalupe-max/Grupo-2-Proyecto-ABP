import { Controlador } from "../controlador.js";
import { iniciarComun, TEXTOS_ESTADOS } from "./VComun.js";

/* Textos de barreras (motivos de bloqueo) */
const TEXTOS_BARRERAS = {
  administrativas: {
    es: "No puedes elegir esta opción porque tu situación administrativa te lo impide.",
    en: "You cannot choose this option because your administrative status prevents it.",
  },
  etnocentrismo: {
    es: "No puedes elegir esta opción porque el etnocentrismo de tu entorno te lo impide.",
    en: "You cannot choose this option because the ethnocentrism around you prevents it.",
  },
  estereotipos: {
    es: "No puedes elegir esta opción porque los estereotipos sociales te lo impiden.",
    en: "You cannot choose this option because social stereotypes prevent it.",
  },
  idioma: {
    es: "No puedes elegir esta opción porque no dominas el idioma.",
    en: "You cannot choose this option because you do not speak the language.",
  },
  normativa_no_inclusiva: {
    es: "No puedes elegir esta opción porque la normativa no es inclusiva.",
    en: "You cannot choose this option because the regulations are not inclusive.",
  },
  desconocimiento: {
    es: "No puedes elegir esta opción porque desconoces cómo acceder a ella.",
    en: "You cannot choose this option because you do not know how to access it.",
  },
  racismo: {
    es: "No puedes elegir esta opción porque has sufrido racismo.",
    en: "You cannot choose this option because you have experienced racism.",
  },
  xenofobia: {
    es: "No puedes elegir esta opción porque has sufrido xenofobia.",
    en: "You cannot choose this option because you have experienced xenophobia.",
  },
  machismo_cultural: {
    es: "No puedes elegir esta opción porque el machismo cultural te lo impide.",
    en: "You cannot choose this option because cultural machismo prevents it.",
  },
  exclusion_educativa_laboral: {
    es: "No puedes elegir esta opción porque sufres exclusión educativa o laboral.",
    en: "You cannot choose this option because you face educational or employment exclusion.",
  },
};

/* Referencias del DOM y estado */
const controlador = new Controlador();
const contenedorRespuestas = document.getElementById("section-respuestas");
const mensajeBloqueo = document.getElementById("mensaje-bloqueo");
const botonConfirmar = document.getElementById("boton-confirmar");
const cajaMensaje = document.getElementById("caja-bloqueo");
const botonVolver = document.getElementById("volver");
const btnInfoPartida = document.getElementById("btn-info-partida");
const dlgInfoPartida = document.getElementById("dlg-info-partida");
const contenidoInfoPartida = document.getElementById("contenido-info-partida");

let datos = null;
let indiceActual = 0;
let numElegida = null;

/* Poner texto bilingüe en un elemento */
function ponerTexto(elemento, es, en) {
  elemento.dataset.es = es;
  elemento.dataset.en = en || es;
  elemento.textContent = elemento.dataset[document.documentElement.lang];
}

/* Mostrar/ocultar mensaje de bloqueo */
function mostrarMensaje(es, en) {
  ponerTexto(mensajeBloqueo, es, en);
  cajaMensaje.classList.add("visible");
}

function ocultarMensaje() {
  cajaMensaje.classList.remove("visible");
}

/* Mostrar motivo de bloqueo de una respuesta */
function mostrarMotivoBloqueo(respuesta) {
  const texto = TEXTOS_BARRERAS[respuesta.barrera] ?? {
    es: `No puedes elegir esta opción (${respuesta.barrera ?? "sin barrera"}).`,
    en: `You cannot choose this option (${respuesta.barrera ?? "no barrier"}).`,
  };
  mostrarMensaje(texto.es, texto.en);
}

/* Seleccionar una respuesta */
function seleccionar(div, numRespuesta) {
  numElegida = numRespuesta;
  contenedorRespuestas.querySelectorAll(".seleccionada").forEach((otra) => otra.classList.remove("seleccionada"));
  div.classList.add("seleccionada");
  ocultarMensaje();
  botonConfirmar.disabled = false;
}

/* Crear el div de una respuesta */
function crearRespuesta(respuesta) {
  const div = document.createElement("div");
  const parrafo = document.createElement("p");
  ponerTexto(parrafo, respuesta.texto_es, respuesta.texto_en);

  if (respuesta.bloqueada) {
    div.className = "respuesta bloqueada";
    div.innerHTML = '<svg class="icono"><use href="./icons/spline.svg#icon-lock"></use></svg>';
    div.addEventListener("mouseenter", () => mostrarMotivoBloqueo(respuesta));
    div.addEventListener("mouseleave", ocultarMensaje);
  } else {
    div.className = "respuesta seleccionable";
    div.addEventListener("click", () => seleccionar(div, respuesta.numRespuesta));
  }

  div.append(parrafo);
  return div;
}

/* Actualizar el título de la etapa */
function actualizarTituloEtapa(etapa) {
  ponerTexto(
    document.getElementById("titulo-etapa"),
    `ETAPA ${etapa.posicion} · ${etapa.texto_es}`,
    `STAGE ${etapa.posicion} · ${etapa.texto_en || etapa.texto_es}`
  );
}

/* Mostrar la pregunta actual */
function mostrarPregunta(conservarSeleccion = false) {
  const pregunta = datos.preguntas[indiceActual];
  const seleccionPrevia = conservarSeleccion ? numElegida : null;
  numElegida = null;

  actualizarTituloEtapa(pregunta.etapa);

  ponerTexto(
    document.getElementById("texto-pregunta"),
    `"${pregunta.texto_es}"`,
    `"${pregunta.texto_en || pregunta.texto_es}"`
  );

  contenedorRespuestas.replaceChildren(...pregunta.respuestas.map(crearRespuesta));
  ocultarMensaje();

  botonConfirmar.disabled = true;
  botonVolver.disabled = indiceActual === 0;

  if (indiceActual === datos.totalPreguntas - 1) ponerTexto(botonConfirmar, "TERMINAR", "FINISH");
  else ponerTexto(botonConfirmar, "CONFIRMAR", "CONFIRM");

  if (seleccionPrevia !== null) {
    const div = [...contenedorRespuestas.children].find(
      (el, i) => pregunta.respuestas[i]?.numRespuesta === seleccionPrevia
    );
    if (div) {
      div.classList.add("seleccionada");
      numElegida = seleccionPrevia;
      botonConfirmar.disabled = false;
    }
  }

  document.getElementById("barra-relleno").style.width = `${((indiceActual + 1) / datos.totalPreguntas) * 100}%`;
}

/* Mostrar fin de partida */
function mostrarFinPartida() {
  contenedorRespuestas.replaceChildren();
  ocultarMensaje();
  botonConfirmar.disabled = true;
  botonVolver.disabled = indiceActual === 0;
  
  let estadisticas = {totalPreguntas: datos.totalPreguntas, 
                      cPregInclusionTotal: datos.cPregInclusionTotal, 
                      totalRespuestas: datos.totalRespuestas, 
                      cRespBloq: datos.cRespBloq};

  controlador.guardarEstadisticas(estadisticas);
  window.location.href = "./resultados.html";

}



/* Construir el contenido del diálogo de info de partida */
function construirInfoPartida() {
  const partida = controlador.obtenerPartida();
  if (!partida) return;

  const idioma = document.documentElement.lang;

  const textos = {
    nombre: { es: "Nombre", en: "Name" },
    vida: { es: "Vida generada", en: "Generated life" },
    respondidas: { es: "Preguntas respondidas", en: "Questions answered" },
    total: { es: "Preguntas totales", en: "Total questions" },
    respDisponibles: { es: "Respuestas disponibles", en: "Available answers" },
    respBloqueadas: { es: "Respuestas bloqueadas", en: "Blocked answers" },
    pregInclusion: { es: "Preguntas con inclusión total", en: "Fully inclusive questions" },
    pregLimitacion: { es: "Preguntas con limitación", en: "Questions with limitations" },
  };

  const filas = [
    [textos.nombre, partida.nombre ?? "—"],
    [textos.respondidas, String(partida.indice)],
    [textos.total, datos ? String(datos.totalPreguntas) : "—"]
  ];

  const fragmento = document.createDocumentFragment();

  for (const [etiqueta, valor] of filas) {
    const p = document.createElement("p");
    const b = document.createElement("b");
    b.dataset.es = etiqueta.es;
    b.dataset.en = etiqueta.en;
    b.textContent = idioma === "en" ? etiqueta.en : etiqueta.es;
    p.append(b, document.createTextNode(": " + valor));
    fragmento.append(p);
  }

  const pVida = document.createElement("p");
  const bVida = document.createElement("b");
  bVida.dataset.es = textos.vida.es;
  bVida.dataset.en = textos.vida.en;
  bVida.textContent = idioma === "en" ? textos.vida.en : textos.vida.es;
  pVida.append(bVida, document.createTextNode(":"));

  const ul = document.createElement("ul");
  for (const estado of partida.vida) {
    const texto = TEXTOS_ESTADOS[estado.codigo];
    const li = document.createElement("li");
    li.textContent = texto
      ? (idioma === "en" ? texto.en : texto.es)
      : estado.codigo;
    ul.append(li);
  }
  pVida.append(ul);
  fragmento.append(pVida);

  contenidoInfoPartida.replaceChildren(fragmento);
}

/* Cargar preguntas al iniciar */
async function cargarPreguntas() {
  try {
    datos = await controlador.obtenerProgreso();

    if (datos.totalPreguntas === 0) {
      mostrarMensaje("No hay preguntas.", "There are no questions.");
      return;
    }

    indiceActual = controlador.obtenerPartida().indice;

    if (indiceActual < datos.totalPreguntas) mostrarPregunta();
    else mostrarFinPartida();
  } catch (error) {
    console.error("No se pudo cargar la partida:", error);
    mostrarMensaje(error.message, "The game could not be loaded.");
  }
}

/* Listeners */
botonConfirmar.addEventListener("click", () => {
  if (numElegida === null) return;

  indiceActual = controlador.guardarRespuesta(
    datos.preguntas[indiceActual].id,
    numElegida
  );

  if (indiceActual < datos.totalPreguntas) mostrarPregunta();
  else mostrarFinPartida();
});

botonVolver.addEventListener("click", () => {
  if (indiceActual === 0) return;

  const partida = controlador.retrocederRespuesta();
  indiceActual = partida.indice;

  if (indiceActual < datos.totalPreguntas) mostrarPregunta();
  else mostrarFinPartida();
});

btnInfoPartida?.addEventListener("click", () => {
  construirInfoPartida();
  dlgInfoPartida.showModal();
});

document.addEventListener("idioma-cambiado", () => {
  if (!datos) return;
  if (indiceActual < datos.totalPreguntas) mostrarPregunta(true);
  else mostrarFinPartida();
  if (dlgInfoPartida?.open) construirInfoPartida();
});

/* Inicialización */
iniciarComun();
ocultarMensaje();
cargarPreguntas();