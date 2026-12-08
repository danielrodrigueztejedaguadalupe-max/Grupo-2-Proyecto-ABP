/**
 * VISTA (administración): la única parte que conoce el HTML.
 * La misma Vista se usa en varias páginas, así que antes de usar un elemento
 * se comprueba que existe (con ?.).
 *  - inicio.html: interruptor "En producción".
 *  - modificar_etapa.html: cada texto es un bloque así:
 *      <div class="campo-traducible">
 *        <input class="texto-es"/> <input class="texto-en"/>
 *        <button class="boton-traducir">Traducir</button>
 *      </div>
 */
export class Vista {
  constructor() {
    this.contenedorPreguntas = document.getElementById("contenedor-preguntas");
    this.botonProduccion = document.getElementById("boton-poner-produccion");
  }

  /** Avisa al Controlador de los clics en "Traducir" y en el interruptor. */
  enlazarEventos(controlador) {
    // Un solo listener para todos los botones "Traducir" (delegación de eventos)
    this.contenedorPreguntas?.addEventListener("click", (evento) => {
      const boton = evento.target.closest(".boton-traducir");
      if (boton) controlador.traducirCampo(boton.closest(".campo-traducible"));
    });
    this.botonProduccion?.addEventListener("click", () => controlador.alternarProduccion());
  }

  /** Muestra un mensaje en una ventana de aviso. */
  avisar(mensaje) {
    alert(mensaje);
  }

  /* ===== Interruptor "En producción" (inicio.html) ===== */

  /** Pinta el interruptor en ON (true), OFF (false) o "?" (null, desconocido). */
  mostrarProduccion(produccion) {
    // La clase "encendido" cambia los colores y mueve el círculo (inicio.css)
    this.botonProduccion.classList.toggle("encendido", produccion === true);
    this.botonProduccion.setAttribute("aria-pressed", String(produccion === true));
    this.botonProduccion.querySelector(".estado").textContent =
      produccion === null ? "?" : produccion ? "ON" : "OFF";
  }

  /** Activa o desactiva (disabled) el interruptor. */
  bloquearProduccion(bloqueado) {
    this.botonProduccion.disabled = bloqueado;
  }

  /* ===== Traducción (modificar_etapa.html) ===== */

  obtenerTextoEspanol(bloque) {
    return bloque.querySelector(".texto-es").value.trim();
  }

  mostrarTraduccion(bloque, traduccion) {
    bloque.querySelector(".texto-en").value = traduccion;
  }

  /** Mientras se espera a la API, el botón se desactiva y pone "Traduciendo...". */
  marcarTraduciendo(bloque, traduciendo) {
    const boton = bloque.querySelector(".boton-traducir");
    boton.disabled = traduciendo;
    boton.textContent = traduciendo ? "Traduciendo..." : "Traducir";
  }
}
