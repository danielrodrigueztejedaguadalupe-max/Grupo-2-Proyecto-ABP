// Vista de modificar_etapa.html
import { iniciarTraduccion } from "./VComun.js"; // importa la función que activa los botones de traducir
import { Controlador } from "../controlador.js";

const controlador = new Controlador(); // objeto Controlador, sirve para pedir las etapas, preguntas y respuestas a la BD
const tituloEtapa = document.getElementById("titulo-etapa"); // el <div> con el nombre y la descripción de la etapa
const contenedor = document.getElementById("contenedor-preguntas"); // el <div> donde se pintan todas las preguntas
const botonAnadirPregunta = document.getElementById("boton-anadir-pregunta"); // botón "+", las preguntas se colocan antes que él
const idEtapa = new URLSearchParams(window.location.search).get("idEtapa"); // lee el idEtapa de la URL (modificar_etapa.html?idEtapa=2)

// crea el HTML de una respuesta y lo devuelve (no lo añade a la página)
// respuesta (sus datos: numRespuesta, texto_es, texto_en, idBarrera, codigo)
function crearRespuestaHTML(respuesta) {
    const item = document.createElement("div");
    item.classList.add("respuesta");
    item.setAttribute("data-num-respuesta", respuesta.numRespuesta); // guarda el número de la respuesta en el div para localizarla luego
    item.innerHTML = `
        <div class="fila-respuesta">
            <p class="nombre-respuesta">Respuesta ${respuesta.numRespuesta}</p>
            <div class="campo-traducible">
                <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español"/>
                <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés"/>
                <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
            </div>
            <select class="select-categoria"><option></option></select>
            <button class="boton-limpiar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-broom"></use></svg></button>
            <button class="boton-desplegar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-close-small"></use></svg></button>
        </div>
    `;
    // los textos se ponen por .value y no dentro del HTML de arriba: así unas comillas en el texto no rompen el input
    item.querySelector(".texto-es").value = respuesta.texto_es ?? "";
    item.querySelector(".texto-en").value = respuesta.texto_en ?? "";
    const opcion = item.querySelector(".select-categoria option"); // por ahora el select solo tiene la barrera que ya tiene la respuesta
    opcion.value = respuesta.idBarrera ?? ""; // si no tiene barrera (null) queda vacío
    opcion.textContent = respuesta.codigo ?? "sin categoría";
    return item; // devuelve el div terminado para que quien llame lo añada a la página
}

// crea el HTML de una pregunta con todas sus respuestas dentro y lo devuelve (no lo añade a la página)
// pregunta (sus datos y su array "respuestas"), posPregunta (el número que se muestra)
function crearPreguntaHTML(pregunta, posPregunta) {
    const item = document.createElement("div");
    item.classList.add("pregunta");
    item.setAttribute("data-id-pregunta", pregunta.id); // guarda el id de la pregunta en el div para localizarla luego
    item.innerHTML = `
        <div class="fila-pregunta">
            <p class="nombre-pregunta">Pregunta ${posPregunta}</p>
            <div class="campo-traducible">
                <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español"/>
                <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés"/>
                <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
            </div>
            <button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
            <button class="boton-desplegar desplegado" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-open"></use></svg></button>
        </div>
    `;
    item.querySelector(".texto-es").value = pregunta.texto_es ?? ""; // igual que en las respuestas, los textos se ponen por .value
    item.querySelector(".texto-en").value = pregunta.texto_en ?? "";

    if (pregunta.respuestas.length > 0) { // si la pregunta no tiene respuestas, no se crea la lista
        const listaRespuestas = document.createElement("div");
        listaRespuestas.classList.add("lista-respuestas");
        pregunta.respuestas.forEach(respuesta => { // recorre cada respuesta de esta pregunta
            listaRespuestas.append(crearRespuestaHTML(respuesta)); // la crea y la añade a la lista
        });
        item.append(listaRespuestas); // añade la lista debajo de la fila de la pregunta
    }
    return item;
}

// pide la etapa elegida y pinta su nombre y su descripción
async function mostrarTituloEtapa() {
    try {
        const etapas = await controlador.obtenerEtapas(); // pide todas las etapas y espera la respuesta (un array)
        const indice = etapas.findIndex(etapa => Number(etapa.id) === Number(idEtapa)); // posición de la etapa elegida en el array (-1 si no está)
        if (indice === -1) return; // si no existe, deja el título vacío

        tituloEtapa.setAttribute("data-id-etapa", idEtapa); // guarda el id de la etapa en el div para localizarla luego
        tituloEtapa.querySelector(".nombre-etapa").textContent = `Etapa ${indice + 1}`; // numerada igual que en el listado (indice empieza en 0)
        tituloEtapa.querySelector(".descripcion-etapa").textContent = etapas[indice].texto_es;
    } catch (error) {
        console.error("No se pudo cargar la etapa:", error);
    }
}

// pide las preguntas y respuestas de la etapa elegida y las pinta
async function listarPreguntas() {
    if (!idEtapa) { // si la URL no trae idEtapa no hay nada que pedir
        console.error("Falta el idEtapa en la URL");
        return;
    }
    try {
        const preguntas = await controlador.obtenerPreguntasRespuestas(idEtapa); // pide las preguntas (cada una con sus respuestas) y espera la respuesta
        let posPregunta = 1; // contador para numerar las preguntas desde 1

        preguntas.forEach(pregunta => { // recorre cada pregunta recibida
            const item = crearPreguntaHTML(pregunta, posPregunta); // crea su div con sus respuestas dentro
            botonAnadirPregunta.before(item); // lo coloca justo antes del botón "+", que se queda al final
            posPregunta++; // suma 1 al contador
        });
    } catch (error) {
        console.error("No se pudieron cargar las preguntas:", error);
    }
}

iniciarTraduccion(contenedor); // activa los botones de traducir dentro del contenedor
mostrarTituloEtapa(); // al cargar la página, pinta el título de la etapa
listarPreguntas(); // al cargar la página, pide las preguntas y las pinta