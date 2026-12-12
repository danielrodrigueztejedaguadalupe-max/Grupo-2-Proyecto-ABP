import { iniciarTraduccion } from "./VComun.js"; // importa la función que activa los botones de traducir
import { Controlador } from "../controlador.js";

const controladorEtapas = new Controlador();
const seccion = document.getElementById("section-listar-etapas"); // el <section> donde se pintan todas las etapas
const botonAnadirEtapa = document.getElementById('boton-anadir-etapa'); // botón "+" para añadir una etapa

const dialogoBorrar = document.getElementById('dialogo-borrar-etapa'); // ventana emergente de "¿eliminar etapa?"
const botonCancelarBorrado = document.getElementById('boton-cancelar-borrado'); // botón "Cancelar" de esa ventana
const botonConfirmarBorrado = document.getElementById('boton-confirmar-borrado'); // botón "Eliminar" de esa ventana

const dialogoVolver = document.getElementById("dialogo-volver"); // ventana emergente de "cambios sin aplicar"

const idsEtapasBorrar = []; // lista con los ids de las etapas a borrar de la BD (se usará al aplicar cambios)

let etapaArrastrada = null; // etapa que se está arrastrando ahora (null = ninguna)

// autoscroll mientras se arrastra
const ZONA_SCROLL = 80; //  píxeles desde el borde donde empieza a hacer scroll
const VELOCIDAD_SCROLL = 6; //  píxeles que se mueve la lista en cada fotograma
let velocidadScroll = 0; // velocidad actual: negativa sube, positiva baja, 0 parado
let scrollActivo = false; // indica si el bucle de scroll ya está funcionando (evita lanzarlo dos veces)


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
    const etapas = seccion.querySelectorAll(".etapa"); // lista con todas las etapas que hay ahora en pantalla
    etapas.forEach((etapa, indice) => { // recorre una a una; indice empieza en 0
        const nombre = etapa.querySelector(".nombre-etapa"); // busca el <p> con el título dentro de esa etapa
        if (nombre) nombre.textContent = `Etapa ${indice + 1}`; // si existe, cambia su texto (indice + 1 porque empieza en 0)
    });
}

// abre el diálogo de borrar y espera a que el usuario pulse un botón
// devuelve una Promesa: true si confirma, false si cancela
function pedirConfirmacionBorrado() {
    return new Promise((resolver) => { // una Promesa es "algo que se resolverá más tarde"; resolver(valor) la termina
        const alConfirmar = () => { limpiar(); resolver(true); }; // se ejecuta al pulsar "Eliminar": limpia y devuelve true
        const alCancelar = () => { limpiar(); resolver(false); }; // se ejecuta al pulsar "Cancelar" o Esc: limpia y devuelve false

        function limpiar() { // quita los listeners y cierra el diálogo
            botonConfirmarBorrado.removeEventListener("click", alConfirmar); // deja de escuchar el click en "Eliminar" (si no, se acumularían)
            botonCancelarBorrado.removeEventListener("click", alCancelar); // deja de escuchar el click en "Cancelar"
            dialogoBorrar.removeEventListener("cancel", alCancelar); // deja de escuchar la tecla Esc
            dialogoBorrar.close(); // cierra el diálogo
        }

        botonConfirmarBorrado.addEventListener("click", alConfirmar); // al hacer click en "Eliminar" ejecuta alConfirmar
        botonCancelarBorrado.addEventListener("click", alCancelar); // al hacer click en "Cancelar" ejecuta alCancelar
        dialogoBorrar.addEventListener("cancel", alCancelar); // al pulsar Esc ejecuta alCancelar

        dialogoBorrar.showModal(); // muestra el diálogo bloqueando el resto de la página
    });
}

// elimina una etapa de la pantalla (y apunta su id si venía de la BD)
async function eliminarEtapa(etapa) {
    const idEtapa = etapa.getAttribute("data-id-etapa"); // lee el id guardado en el div (null si es una etapa nueva)

    if (idEtapa) { // solo si existe en la BD
        const confirmado = await pedirConfirmacionBorrado(); // espera (await) a que el usuario responda en el diálogo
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

// DRAG AND DROP

const imagenVacia = document.createElement("img"); 
imagenVacia.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; // imagen GIF transparente de 1x1 píxel, escrita directamente como texto

// hace scroll continuo mientras velocidadScroll no sea 0
function bucleScroll() {
    if (velocidadScroll === 0) { // si ya no hay que moverse
        scrollActivo = false; // marca que el bucle ha terminado
        return; // y sale (el bucle se corta)
    }
    seccion.scrollTop += velocidadScroll; // scrollTop = cuánto ha bajado la lista; le suma/resta la velocidad
    requestAnimationFrame(bucleScroll); // pide al navegador volver a ejecutar esta función en el siguiente fotograma
}

// decide la velocidad del scroll según dónde esté el cursor
function actualizarScroll(clientY) { // clientY = altura del cursor en la ventana
    const rect = seccion.getBoundingClientRect(); // posición y tamaño de la lista en pantalla (top, bottom)
    if (clientY < rect.top + ZONA_SCROLL) { // si el cursor está cerca del borde de arriba
        velocidadScroll = -VELOCIDAD_SCROLL; // velocidad negativa: sube
    } else if (clientY > rect.bottom - ZONA_SCROLL) { // si está cerca del borde de abajo
        velocidadScroll = VELOCIDAD_SCROLL; // velocidad positiva: baja
    } else { // si está en el centro
        velocidadScroll = 0; // no hay scroll
    }

    if (velocidadScroll !== 0 && !scrollActivo) { // si hay que moverse y el bucle no está funcionando
        scrollActivo = true; // marca que ya está funcionando
        requestAnimationFrame(bucleScroll); // y lo arranca
    }
}

// dragstart: se dispara una vez, al empezar a arrastrar
seccion.addEventListener("dragstart", (evento) => {
    etapaArrastrada = evento.target.closest?.(".etapa"); // busca la etapa que contiene lo arrastrado (?. evita error si no existe closest)
    if (!etapaArrastrada) return; // si no es una etapa, no hace nada

    evento.dataTransfer.setDragImage(imagenVacia, 0, 0); // sustituye el "fantasma" del navegador por la imagen transparente
    evento.dataTransfer.setData("text/plain", ""); // mete un dato vacío porque Firefox lo exige para dejar arrastrar
    evento.dataTransfer.effectAllowed = "move"; // indica que arrastrar es "mover" (cambia el icono del cursor)
    etapaArrastrada.classList.add("arrastrando"); // añade la clase CSS que cambia el color de la etapa
});

// dragover: se dispara muchas veces mientras arrastras por encima de la lista
seccion.addEventListener("dragover", (evento) => {
    evento.preventDefault(); // cancela el comportamiento por defecto; sin esto el navegador no permite soltar
    if (!etapaArrastrada) return; // si no hay etapa arrastrándose, sale

    actualizarScroll(evento.clientY); // comprueba si hay que hacer scroll según la altura del cursor

    const destino = evento.target.closest(".etapa"); // etapa sobre la que está el cursor ahora mismo
    if (!destino || destino === etapaArrastrada) return; // si no hay etapa debajo o es la misma que arrastro, sale

    const mitad = destino.getBoundingClientRect().top + destino.offsetHeight / 2; // calcula la altura del punto medio de la etapa destino
    if (evento.clientY > mitad) { // si el cursor está en la mitad de abajo
        destino.after(etapaArrastrada); // coloca la arrastrada justo después del destino
    } else { // si está en la mitad de arriba
        destino.before(etapaArrastrada); // la coloca justo antes
    }
});

// dragleave: se dispara cuando el cursor sale de un elemento
seccion.addEventListener("dragleave", (evento) => {
    if (!seccion.contains(evento.relatedTarget)) velocidadScroll = 0; // relatedTarget = lo que hay ahora bajo el cursor; si ya no es la lista, para el scroll
});

// dragend: se dispara al soltar (o cancelar) el arrastre
seccion.addEventListener("dragend", () => {
    velocidadScroll = 0; // para el scroll automático
    if (!etapaArrastrada) return; // si no había etapa arrastrada, sale

    etapaArrastrada.classList.remove("arrastrando"); // quita la clase del color de arrastre
    etapaArrastrada = null; // vuelve a "ninguna etapa arrastrándose"
    renumerarEtapas(); // actualiza los números según el nuevo orden
});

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

// boton "Volver": abre el diálogo de aviso
document.getElementById("boton-volver").addEventListener("click", () => {
    dialogoVolver.showModal(); // muestra el diálogo
});

// boton "Seguir editando": cierra el diálogo
document.getElementById("boton-cancelar-volver").addEventListener("click", () => {
    dialogoVolver.close(); // cierra el diálogo y se queda en la página
});

// boton "Salir sin guardar": cambia de página
document.getElementById("boton-confirmar-volver").addEventListener("click", () => {
    window.location.href = "./listado_etapas.html"; // navega a la página del listado, perdiendo los cambios
});

iniciarTraduccion(seccion); // activa los botones de traducir dentro de la sección
listarEtapas(); // al cargar la página, pide las etapas y las pinta