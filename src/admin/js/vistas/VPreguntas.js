// Vista de modificar_etapa.html
import { iniciarComun, iniciarTraduccion, pedirConfirmacion, iniciarVolver, activarArrastre, renumerar, mostrarAviso } from "./VComun.js"; // importa las funciones que comparten las vistas
import { Controlador } from "../controlador.js";

const controlador = new Controlador(); // objeto Controlador, sirve para pedir las etapas, preguntas y respuestas a la BD
const tituloEtapa = document.getElementById("titulo-etapa"); // el <div> con el nombre y la descripción de la etapa
const contenedor = document.getElementById("contenedor-preguntas"); // el <div> donde se pintan todas las preguntas
const botonAnadirPregunta = document.getElementById("boton-anadir-pregunta"); // botón "+" del footer, añade una pregunta nueva al final
const idEtapa = new URLSearchParams(window.location.search).get("idEtapa"); // lee el idEtapa de la URL (modificar_etapa.html?idEtapa=2)

let estados = []; // todos los estados de la BD (se piden una vez al cargar); con ellos se pintan los filtros de cada respuesta
let barreras = []; // todas las barreras de la BD (se piden una vez al cargar); con ellas se rellena el select de cada respuesta
const idsPreguntasBorrar = []; // ids de las preguntas a borrar de la BD (se usará al aplicar cambios)

const dialogoEliminar = document.getElementById("dialogo-eliminar-pregunta"); // ventana emergente de "¿eliminar pregunta?"
const botonCancelarEliminar = document.getElementById("boton-cancelar-eliminar"); // botón "Cancelar" de esa ventana
const botonConfirmarEliminar = document.getElementById("boton-confirmar-eliminar"); // botón "Eliminar" de esa ventana
const RESPUESTAS_POR_PREGUNTA = 4; // una pregunta nueva siempre tiene cuatro respuestas

const botonAplicar = document.getElementById("boton-aplicar-cambios"); // botón "aplicar cambios" del pie

let preguntasBacklog = []; // preguntas sin etapa que siguen en el backlog (se piden una vez al cargar; al recuperar o eliminar una se quita de aquí)
const botonBacklog = document.getElementById("boton-backlog"); // botón gris del pie, abre el backlog
const dialogoBacklog = document.getElementById("dialogo-backlog"); // ventana emergente con la lista del backlog
const listaBacklog = document.getElementById("lista-backlog"); // el <div> donde se pintan las preguntas del backlog
const botonCerrarBacklog = document.getElementById("boton-cerrar-backlog"); // botón "Cerrar" de esa ventana

const dialogoRecuperar = document.getElementById("dialogo-recuperar-pregunta"); // ventana de confirmación de "¿recuperar pregunta?"
const botonCancelarRecuperar = document.getElementById("boton-cancelar-recuperar"); // botón "Cancelar" de esa ventana
const botonConfirmarRecuperar = document.getElementById("boton-confirmar-recuperar"); // botón "Recuperar" de esa ventana

const dialogoEliminarBacklog = document.getElementById("dialogo-eliminar-backlog"); // ventana de confirmación de "¿eliminar del backlog?"
const botonCancelarEliminarBacklog = document.getElementById("boton-cancelar-eliminar-backlog"); // botón "Cancelar" de esa ventana
const botonConfirmarEliminarBacklog = document.getElementById("boton-confirmar-eliminar-backlog"); // botón "Eliminar" de esa ventana

// pasa un código de la BD a texto para mostrar: "en-desarrollo" -> "En desarrollo"
function formatearCodigo(codigo) {
    const texto = (codigo ?? "").replaceAll("-", " ");
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// crea los filtros de una respuesta: un grupo por categoría y un checkbox por estado (devuelve el div, no lo añade)
// respuesta (sus datos, "estados" son los ids de los estados que ya tiene marcados)
function crearFiltrosHTML(respuesta) {
    const filtros = document.createElement("div");
    filtros.classList.add("filtros-respuesta", "oculta"); // empieza oculto, se abre con la flecha

    const grupos = new Map(); // codigo de la categoría -> su div .grupo-filtros (así los estados de una misma categoría van juntos)
    estados.forEach(estado => { // recorre cada estado de la BD
        const categoria = estado.codigoCategoria ?? "otros"; // si no tiene categoría va al grupo "otros"
        if (!grupos.has(categoria)) { // si todavía no existe el grupo de esa categoría, lo crea
            const grupo = document.createElement("div");
            grupo.classList.add("grupo-filtros");
            const etiqueta = document.createElement("span");
            etiqueta.classList.add("etiqueta-filtro");
            etiqueta.textContent = `${formatearCodigo(categoria)}:`;
            grupo.append(etiqueta);
            grupos.set(categoria, grupo);
            filtros.append(grupo);
        }

        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = categoria; // todos los checkbox de una categoría comparten name
        checkbox.value = estado.id; // el valor es el id del estado, es lo que se guardará en la BD
        checkbox.checked = (respuesta.estados ?? []).includes(Number(estado.id)); // marcado si la respuesta ya tiene ese estado
        label.append(checkbox, ` ${formatearCodigo(estado.codigoEstado)}`);
        grupos.get(categoria).append(label);
    });
    return filtros;
}

// rellena el select de una respuesta con "Sin barrera" y todas las barreras de la BD
// select (el <select> de la respuesta), idBarrera (la barrera que tiene la respuesta, null si no tiene o es nueva)
function rellenarSelectBarreras(select, idBarrera) {
    const sinBarrera = document.createElement("option"); // primera opción: sin barrera
    sinBarrera.value = ""; // value vacío = sin barrera (en la BD será null)
    sinBarrera.textContent = "Sin barrera";
    select.append(sinBarrera);

    barreras.forEach(barrera => { // recorre cada barrera de la BD
        const opcion = document.createElement("option");
        opcion.value = barrera.id; // el valor es el id de la barrera, es lo que se guardará en la BD
        opcion.textContent = barrera.texto_es ?? barrera.codigo; // se muestra su texto (si no tiene, su código)
        select.append(opcion);
    });

    select.value = idBarrera ?? ""; // deja marcada la de la BD; si no tiene (null) queda "Sin barrera"
}

// crea el HTML de una respuesta y lo devuelve (no lo añade a la página)
// respuesta (sus datos: numRespuesta, texto_es, texto_en, idBarrera)
function crearRespuestaHTML(respuesta) {
    const item = document.createElement("div");
    item.classList.add("respuesta");
    item.setAttribute("data-num-respuesta", respuesta.numRespuesta); // guarda el número de la respuesta en el div para localizarla luego
    item.innerHTML = `
        <div class="fila-respuesta">
            <p class="nombre-respuesta">Respuesta ${respuesta.numRespuesta}</p>
            <div class="campo-traducible">
                <span>ES</span>
                <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español"/>
                <span>EN</span>
                <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés"/>
            </div>
            <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
            <select class="select-categoria" aria-label="Barrera"></select>
            <button class="boton-limpiar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-broom"></use></svg></button>
            <button class="boton-desplegar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-close-small"></use></svg></button>
        </div>
    `; // la flecha empieza en close-small porque los filtros empiezan ocultos
    // los textos se ponen por .value y no dentro del HTML de arriba: así unas comillas en el texto no rompen el input
    item.querySelector(".texto-es").value = respuesta.texto_es ?? "";
    item.querySelector(".texto-en").value = respuesta.texto_en ?? "";
    rellenarSelectBarreras(item.querySelector(".select-categoria"), respuesta.idBarrera); // select con todas las barreras y la de la respuesta marcada
    item.append(crearFiltrosHTML(respuesta)); // los filtros van debajo de la fila de la respuesta
    return item; // devuelve el div terminado para que quien llame lo añada a la página
}

// crea el HTML de una pregunta con todas sus respuestas dentro y lo devuelve (no lo añade a la página)
// pregunta (sus datos y su array "respuestas"), posPregunta (el número que se muestra), vieneDeBD (true si ya existe en la BD)
function crearPreguntaHTML(pregunta, posPregunta, vieneDeBD) {
    const item = document.createElement("div");
    item.classList.add("pregunta");
    if (vieneDeBD) item.setAttribute("data-id-pregunta", pregunta.id); // si ya existe en la BD, guarda su id en el div para localizarla luego
    item.innerHTML = `
        <div class="fila-pregunta">
            <p class="nombre-pregunta">Pregunta ${posPregunta}</p>
            <div class="campo-traducible">
                <span>ES</span>
                <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español"/>
                <span>EN</span>
                <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés"/>
            </div>
            <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
            <button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
            <button class="boton-desplegar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-close"></use></svg></button>
        </div>
    `;
    item.querySelector(".texto-es").value = pregunta.texto_es ?? ""; // igual que en las respuestas, los textos se ponen por .value
    item.querySelector(".texto-en").value = pregunta.texto_en ?? "";

    if (pregunta.respuestas.length > 0) { // si la pregunta no tiene respuestas, no se crea la lista
        const listaRespuestas = document.createElement("div");
        listaRespuestas.classList.add("lista-respuestas", "oculta"); // empieza oculta, se abre con la flecha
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
        estados = await controlador.obtenerEstados(); // pide todos los estados; hacen falta antes de pintar las respuestas
        barreras = await controlador.obtenerBarreras(); // pide todas las barreras; también hacen falta antes de pintar las respuestas
        preguntasBacklog = await controlador.obtenerBacklogPreguntas(); // pide las preguntas sin etapa (cada una con sus respuestas) para el botón del backlog
        const preguntas = await controlador.obtenerPreguntasRespuestas(idEtapa); // pide las preguntas (cada una con sus respuestas) y espera la respuesta
        let posPregunta = 1; // contador para numerar las preguntas desde 1

        preguntas.forEach(pregunta => { // recorre cada pregunta recibida
            const item = crearPreguntaHTML(pregunta, posPregunta, true); // crea su div con sus respuestas dentro (true = viene de la BD)
            contenedor.append(item); // la añade al final del contenedor
            posPregunta++; // suma 1 al contador
        });
    } catch (error) {
        console.error("No se pudieron cargar las preguntas:", error);
    }
}

// muestra u oculta un bloque y cambia el icono de su flecha
// boton (la flecha pulsada), bloque (lo que se pliega), iconoAbierto / iconoCerrado (ids del icono en spline.svg)
function alternarDesplegable(boton, bloque, iconoAbierto, iconoCerrado) {
    const oculto = bloque.classList.toggle("oculta"); // display: none si pasa a oculto, vuelve a verse si deja de estarlo
    boton.classList.toggle("desplegado", !oculto); // "desplegado" solo mientras el bloque se ve
    boton.querySelector("use").setAttribute("href", `./icons/spline.svg#${oculto ? iconoCerrado : iconoAbierto}`); // cambia el icono
}

// deja la respuesta vacía: textos en blanco y filtros sin marcar (el select no se toca)
function limpiarRespuesta(respuesta) {
    respuesta.querySelectorAll("input").forEach(input => {
        if (input.type === "checkbox") input.checked = false; // los checkbox se desmarcan
        else input.value = ""; // los textos se vacían
    });
}

// elimina una pregunta de la pantalla (y apunta su id si venía de la BD)
// pregunta (el div .pregunta que se quiere eliminar)
async function eliminarPregunta(pregunta) {
    const confirmado = await pedirConfirmacion(dialogoEliminar, botonConfirmarEliminar, botonCancelarEliminar); // espera (await) a que el usuario responda en el diálogo
    if (!confirmado) return; // si cancela, sale de la función sin borrar nada

    const idPregunta = pregunta.getAttribute("data-id-pregunta"); // lee el id guardado en el div (null si es una pregunta nueva)
    if (idPregunta) idsPreguntasBorrar.push(Number(idPregunta)); // si existe en la BD, guarda su id (convertido a número) para borrarla al aplicar cambios

    pregunta.remove(); // quita el div de la página
    renumerarPreguntas(); // actualiza los números de las que quedan
}

// click dentro del contenedor: un solo listener para todos los botones (delegación de eventos), también los de lo que se pinta después
contenedor.addEventListener("click", (evento) => {
    const botonLimpiar = evento.target.closest(".boton-limpiar"); // busca si lo pulsado es (o está dentro de) un botón de limpiar
    if (botonLimpiar) {
        limpiarRespuesta(botonLimpiar.closest(".respuesta"));
        return;
    }

    const botonEliminar = evento.target.closest(".boton-eliminar"); // lo mismo con el botón de eliminar pregunta
    if (botonEliminar) {
        eliminarPregunta(botonEliminar.closest(".pregunta"));
        return;
    }

    const botonDesplegar = evento.target.closest(".boton-desplegar"); // lo mismo con la flecha
    if (!botonDesplegar) return; // si no es ninguno de los tres, sale

    const respuesta = botonDesplegar.closest(".respuesta"); // si está dentro de una respuesta, es la flecha de esa respuesta
    if (respuesta) {
        alternarDesplegable(botonDesplegar, respuesta.querySelector(".filtros-respuesta"), "icon-open-small", "icon-close-small"); // pliega sus filtros
    } else { // si no, es la flecha de la pregunta
        const lista = botonDesplegar.closest(".pregunta").querySelector(".lista-respuestas");
        if (lista) alternarDesplegable(botonDesplegar, lista, "icon-open", "icon-close"); // pliega sus respuestas (una pregunta sin lista no hace nada)
    }
});

// click en "+": añade una pregunta nueva vacía con sus cuatro respuestas vacías
botonAnadirPregunta.addEventListener("click", () => {
    const respuestas = []; // las cuatro respuestas vacías
    for (let numRespuesta = 1; numRespuesta <= RESPUESTAS_POR_PREGUNTA; numRespuesta++) {
        respuestas.push({ numRespuesta, texto_es: "", texto_en: "", idBarrera: null, codigo: null, estados: [] });
    }
    const posPregunta = contenedor.querySelectorAll(".pregunta").length + 1; // cuenta las preguntas que hay y suma 1 para el número de la nueva
    const item = crearPreguntaHTML({ texto_es: "", texto_en: "", respuestas }, posPregunta, false); // false = no viene de la BD
    contenedor.append(item); // la añade al final
    item.scrollIntoView({ behavior: "smooth" }); // baja hasta ella para que se vea
});

// BACKLOG (preguntas sin etapa)

// pinta en el diálogo la lista de preguntas que siguen en el backlog
function pintarBacklog() {
    listaBacklog.innerHTML = ""; // vacía la lista para pintarla de nuevo desde cero

    if (preguntasBacklog.length === 0) { // si no queda ninguna, lo avisa
        const vacio = document.createElement("p");
        vacio.classList.add("backlog-vacio");
        vacio.textContent = "No hay preguntas en el backlog.";
        listaBacklog.append(vacio);
        return; // no hay nada más que pintar
    }

    preguntasBacklog.forEach(pregunta => { // recorre cada pregunta del backlog
        const fila = document.createElement("div");
        fila.classList.add("pregunta-backlog");
        fila.setAttribute("data-id-pregunta", pregunta.id); // guarda su id en el div para saber cuál se pulsa
        fila.innerHTML = `
            <p class="texto-backlog"></p>
            <button class="boton-recuperar" type="button" title="Recuperar en esta etapa"><svg class="icono"><use href="./icons/spline.svg#icon-plus"></use></svg></button>
            <button class="boton-eliminar-backlog" type="button" title="Eliminar por completo"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
        `;
        fila.querySelector(".texto-backlog").textContent = pregunta.texto_es || pregunta.texto_en || "(sin texto)"; // se pone por textContent para que un texto con símbolos no rompa el HTML
        listaBacklog.append(fila);
    });
}

// recupera una pregunta del backlog en esta etapa (se añade al final; en la BD se guarda al aplicar cambios)
// idPregunta (el id de la pregunta que se recupera)
async function recuperarPregunta(idPregunta) {
    const confirmado = await pedirConfirmacion(dialogoRecuperar, botonConfirmarRecuperar, botonCancelarRecuperar); // espera a que el usuario responda en el diálogo
    if (!confirmado) return; // si cancela, no se hace nada

    const indice = preguntasBacklog.findIndex(pregunta => Number(pregunta.id) === Number(idPregunta)); // posición de esa pregunta en el array (-1 si no está)
    if (indice === -1) return;
    const pregunta = preguntasBacklog.splice(indice, 1)[0]; // la quita del array del backlog y la guarda en la constante

    const posPregunta = contenedor.querySelectorAll(".pregunta").length + 1; // número que tendrá al final de la etapa
    const item = crearPreguntaHTML(pregunta, posPregunta, true); // true = viene de la BD, así al aplicar se edita (con esta etapa) en lugar de crearse
    contenedor.append(item); // la añade al final de la etapa

    pintarBacklog(); // actualiza la lista del backlog sin ella
    dialogoBacklog.close(); // cierra el backlog para que se vea la pregunta recuperada
    item.scrollIntoView({ behavior: "smooth" }); // baja hasta ella
}

// elimina por completo una pregunta del backlog (en la BD se borra al aplicar cambios)
// idPregunta (el id de la pregunta que se elimina)
async function eliminarDelBacklog(idPregunta) {
    const confirmado = await pedirConfirmacion(dialogoEliminarBacklog, botonConfirmarEliminarBacklog, botonCancelarEliminarBacklog); // espera a que el usuario responda en el diálogo
    if (!confirmado) return; // si cancela, no se hace nada

    idsPreguntasBorrar.push(Number(idPregunta)); // guarda el id para borrarla con sus respuestas al aplicar cambios
    preguntasBacklog = preguntasBacklog.filter(pregunta => Number(pregunta.id) !== Number(idPregunta)); // la quita del array dejando todas las demás
    pintarBacklog(); // actualiza la lista del backlog sin ella
}

// click en el botón gris: pinta el backlog y abre su diálogo
botonBacklog.addEventListener("click", () => {
    pintarBacklog();
    dialogoBacklog.showModal();
});

botonCerrarBacklog.addEventListener("click", () => dialogoBacklog.close()); // cierra el backlog

// click dentro de la lista del backlog: un solo listener para los botones de todas sus filas (delegación de eventos)
listaBacklog.addEventListener("click", (evento) => {
    const fila = evento.target.closest(".pregunta-backlog"); // fila donde se ha pulsado
    if (!fila) return; // si no es en una fila, sale
    const idPregunta = fila.getAttribute("data-id-pregunta"); // id de la pregunta de esa fila

    if (evento.target.closest(".boton-recuperar")) recuperarPregunta(idPregunta); // botón del plus
    else if (evento.target.closest(".boton-eliminar-backlog")) eliminarDelBacklog(idPregunta); // botón de la papelera
});

// APLICAR CAMBIOS

// lee de la pantalla los datos de una respuesta
// respuesta (el div .respuesta); los textos vacíos se mandan como null y la barrera vacía también
function leerRespuesta(respuesta) {
    const textoEs = respuesta.querySelector(".texto-es").value.trim(); // texto en español sin espacios sobrantes
    const textoEn = respuesta.querySelector(".texto-en").value.trim(); // texto en inglés sin espacios sobrantes
    const barrera = respuesta.querySelector(".select-categoria").value; // id de la barrera elegida ("" si es "Sin barrera")
    const marcados = respuesta.querySelectorAll(".filtros-respuesta input:checked"); // checkbox de estados marcados

    return {
        numRespuesta: Number(respuesta.getAttribute("data-num-respuesta")), // número de la respuesta dentro de su pregunta
        texto_es: textoEs === "" ? null : textoEs, // si está vacío, null
        texto_en: textoEn === "" ? null : textoEn, // si está vacío, null
        idBarrera: barrera === "" ? null : Number(barrera), // sin barrera, null
        estados: [...marcados].map(checkbox => Number(checkbox.value)) // ids de los estados marcados, son los requerimientos de la respuesta
    };
}

// recorre las preguntas, prepara las listas y las manda al servidor
async function aplicarCambios() {
    const preguntasEditar = []; // preguntas que ya están en la bd (también las recuperadas del backlog)
    const preguntasCrear = []; // preguntas nuevas con sus respuestas dentro
    const respuestasEditar = []; // respuestas de las preguntas que ya están en la bd
    let posicion = 1; // posición que se asigna a cada pregunta que se guarda

    contenedor.querySelectorAll(".pregunta").forEach(pregunta => { // recorre las preguntas en el orden en que están en pantalla
        const idPregunta = pregunta.getAttribute("data-id-pregunta"); // id guardado en el div (null si es nueva)
        const textoEs = pregunta.querySelector(".fila-pregunta .texto-es").value.trim(); // texto de la pregunta en español
        const textoEn = pregunta.querySelector(".fila-pregunta .texto-en").value.trim(); // texto de la pregunta en inglés
        const respuestas = [...pregunta.querySelectorAll(".respuesta")].map(leerRespuesta); // sus respuestas ya leídas, en orden

        if (!idPregunta) { // pregunta nueva
            const vacia = textoEs === "" && textoEn === "" && respuestas.every(respuesta => respuesta.texto_es === null && respuesta.texto_en === null); // sin ningún texto en ningún sitio
            if (vacia) return; // una pregunta nueva totalmente vacía no se guarda ni gasta posición
            preguntasCrear.push({ idEtapa: Number(idEtapa), posicion, texto_es: textoEs, texto_en: textoEn, respuestas }); // se crea en esta etapa
        } else { // pregunta que ya existe
            preguntasEditar.push({ id: Number(idPregunta), idEtapa: Number(idEtapa), posicion, texto_es: textoEs, texto_en: textoEn }); // se edita (con esta etapa, así las del backlog quedan dentro)
            respuestas.forEach(respuesta => respuestasEditar.push({ idPregunta: Number(idPregunta), ...respuesta })); // cada respuesta lleva el id de su pregunta
        }
        posicion++; // la siguiente pregunta tendrá la posición siguiente
    });

    botonAplicar.disabled = true; // desactiva el botón mientras se guarda para que no se pulse dos veces
    try {
        const respuesta = await controlador.aplicarCambiosPreguntas({ // manda las listas; php las aplica en una transacción
            idEtapa: Number(idEtapa),
            idsPreguntasBorrar,
            preguntasEditar,
            preguntasCrear,
            respuestasEditar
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

// DRAG AND DROP (solo entre preguntas)

// recorre las preguntas y les pone "Pregunta 1", "Pregunta 2" según su orden actual
function renumerarPreguntas() {
    renumerar(contenedor, ".pregunta", ".nombre-pregunta", "Pregunta"); // usa la función común de VComun.js
}

// una pregunta solo se puede arrastrar si se agarra por su nombre ("Pregunta 1"); así los inputs siguen permitiendo seleccionar texto
contenedor.addEventListener("mousedown", (evento) => {
    const nombre = evento.target.closest(".nombre-pregunta");
    if (nombre) nombre.closest(".pregunta").setAttribute("draggable", "true");
});

// si se suelta el ratón sin haber arrastrado, la pregunta deja de ser arrastrable
contenedor.addEventListener("mouseup", () => {
    contenedor.querySelectorAll(".pregunta[draggable]").forEach(pregunta => pregunta.removeAttribute("draggable"));
});

// al soltar una pregunta deja de ser arrastrable (hasta que se agarre otra vez por el nombre) y se renumeran
activarArrastre(contenedor, ".pregunta", (pregunta) => {
    pregunta.removeAttribute("draggable");
    renumerarPreguntas();
});

iniciarComun(); // prepara el menú
iniciarVolver("./listado_etapas.html"); // activa el botón "Volver" con su diálogo
iniciarTraduccion(contenedor); // activa los botones de traducir dentro del contenedor
mostrarTituloEtapa(); // al cargar la página, pinta el título de la etapa
listarPreguntas(); // al cargar la página, pide las preguntas y las pinta
