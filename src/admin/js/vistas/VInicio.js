// Vista de inicio.html: avisos del contenido (con su detalle) e interruptor "En producción"
import { Controlador } from "../controlador.js";
import { iniciarComun, mostrarAviso, pedirConfirmacion } from "./VComun.js"; // importa el diálogo de aviso (sustituye al alert) y el de confirmación

const controlador = new Controlador(); // objeto Controlador, sirve para pedir los avisos y cambiar la producción
const boton = document.getElementById("boton-poner-produccion"); // botón-interruptor del pie
const seccionAvisos = document.getElementById("section-advertencias-inicio"); // el <section> donde se pintan los avisos
const dialogoDetalle = document.getElementById("dialogo-detalle-aviso"); // ventana emergente con lo que causa un aviso
const dialogoQuitarProduccion = document.getElementById("dialogo-quitar-produccion"); // ventana emergente de "¿quitar de producción?"
const botonCancelarQuitarProduccion = document.getElementById("boton-cancelar-quitar-produccion"); // botón "Cancelar" de esa ventana
const botonConfirmarQuitarProduccion = document.getElementById("boton-confirmar-quitar-produccion"); // botón "Quitar" de esa ventana
const tituloDetalle = document.getElementById("titulo-detalle-aviso"); // el <h2> de esa ventana
const explicacionDetalle = document.getElementById("explicacion-detalle-aviso"); // el <p> que explica cuándo salta ese aviso
const listaDetalle = document.getElementById("lista-detalle-aviso"); // el <div> donde se pintan los elementos que causan el aviso
const botonCerrarDetalle = document.getElementById("boton-cerrar-detalle-aviso"); // botón "Cerrar" de esa ventana
let produccion = false; // estado de producción actual (true = ON)
let avisos = null; // objeto con la lista de elementos de cada aviso; null = no se ha podido comprobar

const TEXTO_ERRORES = "Corregir errores para poner en producción"; // texto que sale al pasar el ratón por el botón si hay errores
const SIN_TEXTO = "(sin texto)"; // lo que se muestra cuando un texto está vacío

// texto de un campo, o SIN_TEXTO si está vacío
// texto (el valor que viene de la BD, puede ser null)
function textoOVacio(texto) {
  const limpio = (texto ?? "").trim(); // ?? cambia null por "" y trim quita los espacios de los lados
  return limpio === "" ? SIN_TEXTO : limpio; // si no queda nada, devuelve el texto de relleno
}

// "Etapa 2"
// elemento (la fila que manda PHP, con posicionEtapa)
function ubicacionEtapa(elemento) {
  return `Etapa ${elemento.posicionEtapa}`;
}

// "Etapa 2 · Pregunta 3"
// elemento (la fila que manda PHP, con posicionEtapa y posicionPregunta)
function ubicacionPregunta(elemento) {
  return `${ubicacionEtapa(elemento)} · Pregunta ${elemento.posicionPregunta}`;
}

// cada aviso: clave (la misma que devuelve PHP), singular y plural (para escribir "Hay 1 etapa..." o "Hay 3 etapas..."),
// titulo y explicacion (para el diálogo de "Ver más") y describir (convierte un elemento en su ubicación y sus líneas de detalle)
const AVISOS = [
  {
    clave: "etapasSinTraducir", singular: "etapa sin traducir", plural: "etapas sin traducir",
    titulo: "Etapas sin traducir", explicacion: "Estas etapas no tienen el texto en inglés.",
    describir: elemento => ({ ubicacion: ubicacionEtapa(elemento), lineas: [["Español", textoOVacio(elemento.textoEtapa)]] })
  },
  {
    clave: "preguntasSinTraducir", singular: "pregunta sin traducir", plural: "preguntas sin traducir",
    titulo: "Preguntas sin traducir", explicacion: "Estas preguntas no tienen el texto en inglés.",
    describir: elemento => ({ ubicacion: ubicacionPregunta(elemento), lineas: [["Español", textoOVacio(elemento.textoPregunta)]] })
  },
  {
    clave: "respuestasSinTraducir", singular: "respuesta sin traducir", plural: "respuestas sin traducir",
    titulo: "Respuestas sin traducir", explicacion: "Estas respuestas tienen el texto en español pero no en inglés.",
    describir: elemento => ({
      ubicacion: `${ubicacionPregunta(elemento)} · Respuesta ${elemento.numRespuesta}`,
      lineas: [["Pregunta", textoOVacio(elemento.textoPregunta)], ["Respuesta", textoOVacio(elemento.textoRespuesta)]]
    })
  },
  {
    clave: "etapasSinPreguntas", singular: "etapa sin preguntas", plural: "etapas sin preguntas",
    titulo: "Etapas sin preguntas", explicacion: "Estas etapas no tienen ninguna pregunta.",
    describir: elemento => ({ ubicacion: ubicacionEtapa(elemento), lineas: [["Español", textoOVacio(elemento.textoEtapa)]] })
  },
  {
    clave: "preguntasSinRespuestasCompletas", singular: "pregunta sin respuestas completas", plural: "preguntas sin respuestas completas",
    titulo: "Preguntas sin respuestas completas", explicacion: "Estas preguntas no tienen respuestas o alguna de sus respuestas no tiene el texto en español.",
    describir: elemento => ({
      ubicacion: ubicacionPregunta(elemento),
      lineas: [
        ["Pregunta", textoOVacio(elemento.textoPregunta)],
        ["Falta", Number(elemento.totalRespuestas) === 0 ? "No tiene ninguna respuesta" : `Respuestas sin texto en español: ${elemento.respuestasSinTexto.join(", ")}`] // sin respuestas, o los números de las respuestas vacías
      ]
    })
  },
  {
    clave: "preguntasSinInclusionTotal", singular: "pregunta sin ninguna respuesta con total inclusión", plural: "preguntas sin ninguna respuesta con total inclusión",
    titulo: "Preguntas sin respuesta con total inclusión", explicacion: "Ninguna respuesta de estas preguntas tiene total inclusión: una respuesta con texto, sin barrera y sin estados requeridos.",
    describir: elemento => ({ ubicacion: ubicacionPregunta(elemento), lineas: [["Pregunta", textoOVacio(elemento.textoPregunta)]] })
  }
];

// true = ON, false = OFF, null = desconocido
// estado (el estado de producción que se quiere mostrar)
function mostrarProduccion(estado) {
  boton.classList.toggle("encendido", estado === true); // con "encendido" el CSS cambia de lado el círculo y el texto del interruptor
  boton.setAttribute("aria-pressed", String(estado === true));
  boton.querySelector(".estado").textContent = estado === null ? "?" : estado ? "ON" : "OFF";
}

// pinta un aviso en la sección, con su botón "Ver más" a la izquierda
// clave (la clave del aviso, se guarda en el botón para saber cuál abrir), texto (el mensaje ya escrito)
function pintarAviso(clave, texto) {
  const aviso = document.createElement("div"); // contenedor del aviso
  aviso.classList.add("advertencia-mensaje");
  aviso.innerHTML = `
    <svg class="icono"><use href="./icons/spline.svg#icon-warning"></use></svg>
    <p></p>
    <button type="button" class="boton-ver-mas">Ver más</button>
  `;
  aviso.querySelector(".boton-ver-mas").setAttribute("data-clave", clave); // guarda la clave del aviso en el botón para localizarlo luego
  aviso.querySelector("p").textContent = texto; // por textContent y no dentro del HTML de arriba
  seccionAvisos.append(aviso);
}

// pinta un aviso por cada caso que tenga al menos un elemento
function pintarAvisos() {
  seccionAvisos.innerHTML = ""; // vacía los avisos anteriores
  AVISOS.forEach(aviso => {
    const cantidad = avisos[aviso.clave].length; // cuántos elementos tiene la lista de este aviso
    if (cantidad > 0)
      pintarAviso(aviso.clave, cantidad === 1 ? `Hay 1 ${aviso.singular}` : `Hay ${cantidad} ${aviso.plural}`);
  });

  if (!controlador.hayErrores(avisos)) { // si ninguna lista tiene elementos, no hay nada que corregir
    const mensaje = document.createElement("p"); // el mensaje de "todo correcto"
    mensaje.classList.add("mensaje-sin-errores");
    mensaje.textContent = "No se han encontrado errores";
    seccionAvisos.append(mensaje);
  }
}

// pinta en el diálogo los elementos que causan un aviso y lo abre
// clave (la clave del aviso que se quiere ver)
function abrirDetalle(clave) {
  const aviso = AVISOS.find(avisoConfigurado => avisoConfigurado.clave === clave); // busca la configuración de ese aviso
  if (!aviso) return; // si la clave no existe, no hace nada

  tituloDetalle.textContent = aviso.titulo;
  explicacionDetalle.textContent = aviso.explicacion;
  listaDetalle.innerHTML = ""; // vacía lo que hubiera de otro aviso

  avisos[aviso.clave].forEach(elemento => { // elemento es cada fila que manda PHP
    const descripcion = aviso.describir(elemento); // pasa la fila a su ubicación y sus líneas
    const fila = document.createElement("div"); // una tarjeta por elemento
    fila.classList.add("elemento-aviso");

    const ubicacion = document.createElement("p"); // "Etapa 2 · Pregunta 3"
    ubicacion.classList.add("ubicacion-aviso");
    ubicacion.textContent = descripcion.ubicacion;
    fila.append(ubicacion);

    descripcion.lineas.forEach(([etiqueta, texto]) => { // cada línea es una pareja [etiqueta, texto]
      const linea = document.createElement("p"); // "Pregunta: ¿...?"
      linea.classList.add("linea-aviso");
      const negrita = document.createElement("span"); // la etiqueta, en negrita por CSS
      negrita.textContent = `${etiqueta}: `;
      linea.append(negrita, texto); // append acepta nodos y texto a la vez, y el texto no se interpreta como HTML
      fila.append(linea);
    });

    listaDetalle.append(fila);
  });

  dialogoDetalle.showModal(); // lo muestra
}

// con errores el botón se queda gris (y desactivado si está en OFF); sin errores se pone rojo
function actualizarBloqueo() {
  const hayErrores = controlador.hayErrores(avisos);
  boton.disabled = !controlador.puedeCambiarProduccion(produccion, hayErrores);
  boton.classList.toggle("sin-errores", hayErrores === false); // el CSS le da el fondo rojo solo cuando no hay ningún error
  const texto = hayErrores ? TEXTO_ERRORES : ""; // sin errores no hay texto
  boton.title = texto;
  boton.parentElement.title = texto; // el mismo texto en el footer, por si el navegador no enseña el title de un botón desactivado
}

async function cargarProduccion() {
  try {
    produccion = await controlador.obtenerProduccion();
    mostrarProduccion(produccion);
    avisos = await controlador.comprobarAvisos();
    pintarAvisos();
    actualizarBloqueo();
  } catch (error) {
    console.error("No se pudo leer el estado de producción:", error);
    mostrarProduccion(null);
  }
}

// click dentro de la sección: un solo listener para todos los botones "Ver más" (delegación de eventos)
seccionAvisos.addEventListener("click", (evento) => {
  const botonVerMas = evento.target.closest(".boton-ver-mas"); // busca si lo pulsado es un botón "Ver más"
  if (botonVerMas) abrirDetalle(botonVerMas.getAttribute("data-clave")); // si lo es, abre el detalle de su aviso
});

botonCerrarDetalle.addEventListener("click", () => dialogoDetalle.close()); // cierra el diálogo de detalle

boton.addEventListener("click", async () => {
  if (produccion) { // solo se pide confirmación al quitar de producción; ponerlo en producción no la necesita
    const confirmado = await pedirConfirmacion(dialogoQuitarProduccion, botonConfirmarQuitarProduccion, botonCancelarQuitarProduccion); // espera (await) a que el usuario responda en el diálogo
    if (!confirmado) return; // si cancela, no se cambia nada
  }
  boton.disabled = true; // que no se pulse dos veces
  try {
    produccion = await controlador.cambiarProduccion(!produccion);
    mostrarProduccion(produccion);
  } catch (error) {
    console.error("No se pudo cambiar el estado de producción:", error);
    await mostrarAviso("No se pudo cambiar", "No se ha podido cambiar el estado de producción. Inténtalo más tarde."); // diálogo en lugar de alert
  }
  actualizarBloqueo();
});

iniciarComun(); // prepara el menú
cargarProduccion();
