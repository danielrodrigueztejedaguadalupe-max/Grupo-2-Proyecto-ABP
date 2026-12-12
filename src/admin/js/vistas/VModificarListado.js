import { iniciarTraduccion, pedirConfirmacion, iniciarVolver, activarArrastre, renumerar } from "./VComun.js"; // importa las funciones que comparten las vistas
import { Controlador } from "../controlador.js";

const controladorEtapas = new Controlador();
const seccion = document.getElementById("section-listar-etapas"); // el <section> donde se pintan todas las etapas
const botonAnadirEtapa = document.getElementById('boton-anadir-etapa'); // botón "+" para añadir una etapa

const dialogoBorrar = document.getElementById('dialogo-borrar-etapa'); // ventana emergente de "¿eliminar etapa?"
const botonCancelarBorrado = document.getElementById('boton-cancelar-borrado'); // botón "Cancelar" de esa ventana
const botonConfirmarBorrado = document.getElementById('boton-confirmar-borrado'); // botón "Eliminar" de esa ventana

const idsEtapasBorrar = []; // lista con los ids de las etapas a borrar de la BD (se usará al aplicar cambios)


// crea el HTML de una etapa y lo devuelve (no lo añade a la página)
// etapa (sus datos), posEtapa (el número que se muestra), vieneDeBD (true si ya existe en la BD)
function crearEtapaHTML(etapa, posEtapa, vieneDeBD) {
    const item = document.createElement("div");
    item.classList.add("etapa");
    if (vieneDeBD) item.setAttribute("data-id-etapa", etapa.id); // si ya existe en la BD, guarda su id en el div para localizarla luego
    item.setAttribute("draggable", "true"); // permite arrastrar este div con el ratón
    item.innerHTML = `
        <p class="nombre-etapa">Etapa ${posEtapa}</p>
        <div class="campo-traducible">
            <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="${etapa.texto_es ?? ""}"/>
            <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés" value="${etapa.texto_en ?? ""}"/>
        </div>
        <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
        <button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
    `;
    return item; // devuelve el div terminado para que quien llame lo añada a la página
}

// recorre las etapas y les pone "Etapa 1", "Etapa 2" según su orden actual
function renumerarEtapas() {
    renumerar(seccion, ".etapa", ".nombre-etapa", "Etapa"); // usa la función común de VComun.js
}

// elimina una etapa de la pantalla (y apunta su id si venía de la BD)
async function eliminarEtapa(etapa) {
    const idEtapa = etapa.getAttribute("data-id-etapa"); // lee el id guardado en el div (null si es una etapa nueva)

    if (idEtapa) { // solo si existe en la BD
        const confirmado = await pedirConfirmacion(dialogoBorrar, botonConfirmarBorrado, botonCancelarBorrado); // espera (await) a que el usuario responda en el diálogo
        if (!confirmado) return; // si cancela, sale de la función sin borrar nada
        idsEtapasBorrar.push(Number(idEtapa)); // guarda el id (convertido a número) para borrarlo en la BD al aplicar cambios
    }

    etapa.remove(); // quita el div de la página
    renumerarEtapas(); // actualiza los números de las que quedan
}

// pide las etapas a la BD y las pinta
async function listarEtapas() {
    try { // intenta ejecutar esto; si algo falla salta al catch
        const etapas = await controladorEtapas.obtenerEtapas(); // pide las etapas y espera la respuesta (un array)
        let posEtapa = 1; // contador para numerar las etapas desde 1

        etapas.forEach(etapa => { // recorre cada etapa recibida
            const item = crearEtapaHTML(etapa, posEtapa, true); // crea su div (true = viene de la BD)
            seccion.append(item); // lo añade al final de la sección
            posEtapa++; // suma 1 al contador
        });
    } catch (error) { // si hubo algún error
        console.error("No se pudieron cargar las etapas:", error); // lo muestra en la consola del navegador
    }
}

// click en "+": añade una etapa nueva vacía
botonAnadirEtapa.addEventListener("click", () => {
    const posEtapa = seccion.querySelectorAll(".etapa").length + 1; // cuenta las etapas que hay y suma 1 para el número de la nueva
    const item = crearEtapaHTML({ texto_es: "", texto_en: "" }, posEtapa, false); // crea la etapa con textos vacíos (false = no viene de la BD)
    seccion.append(item); // la añade al final de la lista
});

// click dentro de la lista: un solo listener para todos los botones de eliminar (delegación de eventos)
seccion.addEventListener("click", (evento) => {
    const botonEliminar = evento.target.closest(".boton-eliminar"); // busca si lo pulsado es (o está dentro de) un botón de eliminar
    if (!botonEliminar) return; // si no lo es, sale
    const etapa = botonEliminar.closest(".etapa"); // busca la etapa a la que pertenece ese botón
    if (etapa) eliminarEtapa(etapa); // si la encuentra, la elimina
});

activarArrastre(seccion, ".etapa", renumerarEtapas); // activa arrastrar etapas; al soltar se renumeran
iniciarVolver("./listado_etapas.html"); // activa el botón "Volver" con su diálogo
iniciarTraduccion(seccion); // activa los botones de traducir dentro de la sección
listarEtapas(); // al cargar la página, pide las etapas y las pinta
