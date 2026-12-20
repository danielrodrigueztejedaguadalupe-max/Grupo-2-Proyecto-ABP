import { iniciarComun, iniciarTraduccion, pedirConfirmacion, iniciarVolver, activarArrastre, renumerar, mostrarAviso, confirmarQuitarProduccion } from "./VComun.js"; // importa las funciones que comparten las vistas
import { Controlador } from "../controlador.js";

const controladorEtapas = new Controlador();
const seccion = document.getElementById("section-listar-etapas"); // el <section> donde se pintan todas las etapas
const botonAnadirEtapa = document.getElementById('boton-anadir-etapa'); // botón "+" para añadir una etapa

const dialogoBorrar = document.getElementById('dialogo-borrar-etapa'); // ventana emergente de "¿eliminar etapa?"
const botonCancelarBorrado = document.getElementById('boton-cancelar-borrado'); // botón "Cancelar" de esa ventana
const botonConfirmarBorrado = document.getElementById('boton-confirmar-borrado'); // botón "Eliminar" de esa ventana

const idsEtapasBorrar = []; // lista con los ids de las etapas a borrar de la BD (se usará al aplicar cambios)

const botonAplicar = document.getElementById('boton-aplicar-cambios'); // botón "aplicar cambios" del pie
const dialogoVaciadas = document.getElementById('dialogo-etapas-vaciadas'); // ventana que avisa de las etapas que se eliminarán de la bd
const listaVaciadas = document.getElementById('lista-etapas-vaciadas'); // <ul> donde se listan esas etapas
const botonCancelarVaciadas = document.getElementById('boton-cancelar-vaciadas'); // botón "cancelar" de esa ventana
const botonConfirmarVaciadas = document.getElementById('boton-confirmar-vaciadas'); // botón "eliminar" de esa ventana

// crea el HTML de una etapa y lo devuelve (no lo añade a la página)
// etapa (sus datos), posEtapa (el número que se muestra), vieneDeBD (true si ya existe en la BD)
function crearEtapaHTML(etapa, posEtapa, vieneDeBD) {
    const item = document.createElement("div");
    item.classList.add("etapa");
    if (vieneDeBD) item.setAttribute("data-id-etapa", etapa.id); // si ya existe en la BD, guarda su id en el div para localizarla luego

    item.innerHTML = `
        <p class="nombre-etapa">Etapa ${posEtapa}</p>
        <div class="campo-traducible">
            <span>ES</span>
            <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="${etapa.texto_es ?? ""}"/>
            <span>EN</span>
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

        etapas.forEach(etapa => {
            const item = crearEtapaHTML(etapa, posEtapa, true); // crea su div (true = viene de la BD)
            seccion.append(item);
            posEtapa++;
        });
    } catch (error) {
        console.error("No se pudieron cargar las etapas:", error); 
    }
}

// click en "+": añade una etapa nueva vacía
botonAnadirEtapa.addEventListener("click", () => {
    const posEtapa = seccion.querySelectorAll(".etapa").length + 1; // cuenta las etapas que hay y suma 1 para el número de la nueva
    const item = crearEtapaHTML({ texto_es: "", texto_en: "" }, posEtapa, false); // crea la etapa con textos vacíos (false = no viene de la BD)
    seccion.append(item);
});

// click dentro de la lista: un solo listener para todos los botones de eliminar (delegación de eventos)
seccion.addEventListener("click", (evento) => {
    const botonEliminar = evento.target.closest(".boton-eliminar"); // busca si lo pulsado es (o está dentro de) un botón de eliminar
    if (!botonEliminar) return; // si no lo es, sale
    const etapa = botonEliminar.closest(".etapa"); // busca la etapa a la que pertenece ese botón
    if (etapa) eliminarEtapa(etapa); // si la encuentra, la elimina
});

// dice si una etapa tiene texto en alguno de sus dos campos
function tieneTexto(etapa) {
    const textoEs = etapa.querySelector(".texto-es").value.trim(); // texto en español sin espacios al principio ni al final
    const textoEn = etapa.querySelector(".texto-en").value.trim(); // texto en inglés sin espacios al principio ni al final
    return textoEs !== "" || textoEn !== ""; // true si al menos uno tiene algo escrito
}

// recorre las etapas, prepara las tres listas y las manda al servidor
async function aplicarCambios() {
    const idsBorrar = [...idsEtapasBorrar]; // copia de los ids ya marcados para borrar (el ... copia el array)
    const etapasEditar = []; // etapas de la bd que se actualizan
    const etapasCrear = []; // etapas nuevas que se insertan
    const vaciadas = []; // etapas de la bd que se han quedado sin texto
    let posicion = 1; // posición que se asigna a cada etapa que se guarda

    seccion.querySelectorAll(".etapa").forEach(etapa => { // recorre las etapas en el orden en que están en pantalla
        const idEtapa = etapa.getAttribute("data-id-etapa"); // id guardado en el div (null si es nueva)

        if (!tieneTexto(etapa)) { // paso 1: las que no tienen texto no se guardan
            if (idEtapa) vaciadas.push(etapa); // si venía de la bd, se apunta para avisar al usuario
            return; // pasa a la siguiente sin gastar posición
        }

        const datos = { // lo que se manda de cada etapa
            posicion: posicion, // su posición final
            texto_es: etapa.querySelector(".texto-es").value.trim(), // texto en español limpio
            texto_en: etapa.querySelector(".texto-en").value.trim() // texto en inglés limpio
        };

        if (idEtapa) etapasEditar.push({ id: Number(idEtapa), ...datos }); // si venía de la bd, se edita (con su id como número)
        else etapasCrear.push(datos); // si no, se crea
        posicion++; // la siguiente etapa con texto tendrá la posición siguiente
    });

    if (vaciadas.length > 0) { // si alguna etapa de la bd se ha quedado vacía
        listaVaciadas.innerHTML = "";
        vaciadas.forEach(etapa => {
            const li = document.createElement("li");
            li.textContent = etapa.querySelector(".nombre-etapa").textContent; // pone su nombre ("Etapa 3")
            listaVaciadas.append(li); // lo añade a la lista del diálogo
        });

        const confirmado = await pedirConfirmacion(dialogoVaciadas, botonConfirmarVaciadas, botonCancelarVaciadas); // espera a que el usuario responda
        if (!confirmado) return; // si cancela, no se manda nada y sigue editando

        vaciadas.forEach(etapa => idsBorrar.push(Number(etapa.getAttribute("data-id-etapa")))); // si confirma, sus ids pasan a la lista de borrado
    }

    const confirmado = await confirmarQuitarProduccion(); // si el juego está en producción, avisa de que se quitará y espera a que el usuario responda
    if (!confirmado) return; // si cancela, no se manda nada y sigue editando

    botonAplicar.disabled = true; // desactiva el botón mientras se guarda para que no se pulse dos veces
    try {
        const respuesta = await controladorEtapas.aplicarCambiosEtapas({ // manda las tres listas; php las aplica en este orden: borrar, editar, crear
            idsEtapasBorrar: idsBorrar,
            etapasEditar: etapasEditar,
            etapasCrear: etapasCrear
        });
        if (!respuesta.ok) throw new Error(respuesta.mensaje); // si php responde ok: false, lo trata como error
        window.location.href = "./listado_etapas.html"; // todo bien: vuelve al listado
    } catch (error) {
        console.error("No se pudieron aplicar los cambios:", error); // lo muestra en la consola
        await mostrarAviso("No se pudieron aplicar los cambios", "Ha ocurrido un error al guardar. Inténtalo de nuevo."); // avisa con un diálogo
        botonAplicar.disabled = false; // vuelve a activar el botón para poder reintentar
    }
}

botonAplicar.addEventListener("click", aplicarCambios); // al pulsar "aplicar cambios" se ejecuta todo lo anterior

activarArrastre(seccion, ".etapa", renumerarEtapas); // activa arrastrar etapas; al soltar se renumeran
iniciarComun(); // prepara el menú
iniciarVolver("./listado_etapas.html"); // activa el botón "Volver" con su diálogo
iniciarTraduccion(seccion); // activa los botones de traducir dentro de la sección
listarEtapas();
