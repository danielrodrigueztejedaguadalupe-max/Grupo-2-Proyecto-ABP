import { iniciarTraduccion } from "./VComun.js"; // importa la función que activa los botones de traducir
import { Controlador } from "../controlador.js";

const controladorEtapas = new Controlador(); // objeto Controlador, sirve para pedir las etapas a la BD
const seccion = document.getElementById("section-listar-etapas"); // el <section> donde se pintan todas las etapas

// pide las etapas a la BD y las pinta
async function listarEtapas() {
    const etapas = await controladorEtapas.obtenerEtapas(); // pide las etapas y espera la respuesta (un array)
    let posEtapa = 1; // contador para numerar las etapas desde 1

    etapas.forEach(etapa => { // recorre cada etapa recibida
        const item = document.createElement("div");
        item.classList.add("etapa");
        item.setAttribute("data-id-etapa", etapa.id); // guarda el id de la etapa en el div para localizarla luego
        item.innerHTML = `
            <p class="nombre-etapa">Etapa ${posEtapa}</p>
            <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="${etapa.texto_es}" disabled/>
            <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés" value="${etapa.texto_en}" disabled/>
            <a href="./modificar_etapa.html?idEtapa=${etapa.id}"><button class="boton-editar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
        `;
        seccion.append(item); // lo añade al final de la sección
        posEtapa++;
    });
}

iniciarTraduccion(seccion); // activa los botones de traducir dentro de la sección
listarEtapas(); // al cargar la página, pide las etapas y las pinta