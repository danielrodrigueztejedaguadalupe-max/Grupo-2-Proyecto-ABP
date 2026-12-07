/**
 * CONTROLADOR (administración): la Vista le avisa de lo que se pulsa, él pide
 * los datos al Modelo y le dice a la Vista qué mostrar.
 *
 * INTERRUPTOR "EN PRODUCCIÓN" (inicio.html)
 * El estado está en el servidor, en php/config/produccion.txt ("1" ON, "0" OFF),
 * y vida_generada.html lo lee para saber si el juego está disponible.
 *  - Al abrir la página: se lee el estado y cuántos textos faltan por traducir.
 *  - Al pulsar: PHP guarda el estado contrario y se pinta lo que PHP guardó.
 *  - Requisito del cliente: con el juego en OFF y textos sin traducir, el
 *    interruptor queda con disabled y no se puede encender. En ON siempre se
 *    puede pulsar, para poder apagar el juego.
 *
 * BOTÓN "TRADUCIR" (modificar_etapa.html)
 * Traduce con MyMemory el texto en español y lo pone en el campo en inglés.
 * Todavía no se guarda en la BD: lo hará "Aplicar cambios" cuando exista su PHP.
 */
export class Controlador {
  constructor(modelo, vista) {
    this.modelo = modelo;
    this.vista = vista;
    this.produccion = false; // lo que muestra el interruptor
    this.sinTraducir = null; // null = no se ha podido comprobar
  }

  iniciar() {
    this.vista.enlazarEventos(this);
    if (this.vista.botonProduccion) this.cargarProduccion();
  }

  /** Lee el estado de producción y los textos sin traducir al abrir inicio.html. */
  async cargarProduccion() {
    // El botón empieza con disabled en el HTML hasta que llegan los datos
    try {
      this.produccion = await this.modelo.obtenerProduccion();
      this.vista.mostrarProduccion(this.produccion);
      this.sinTraducir = await this.modelo.contarSinTraducir();
      this.actualizarBloqueo();
    } catch (error) {
      // Sin datos fiables no se deja tocar: se queda bloqueado con "?"
      console.error("No se pudo leer el estado de producción:", error);
      this.vista.mostrarProduccion(null);
    }
  }

  /** En OFF solo se puede encender si está todo traducido (sinTraducir === 0). */
  actualizarBloqueo() {
    this.vista.bloquearProduccion(!this.produccion && this.sinTraducir !== 0);
  }

  /** Pide a PHP el estado contrario al actual y pinta el que queda guardado. */
  async alternarProduccion() {
    this.vista.bloquearProduccion(true); // que no se pulse dos veces seguidas
    try {
      this.produccion = await this.modelo.cambiarProduccion(!this.produccion);
      this.vista.mostrarProduccion(this.produccion);
    } catch (error) {
      console.error("No se pudo cambiar el estado de producción:", error);
      this.vista.avisar("No se ha podido cambiar el estado de producción. Inténtalo más tarde.");
    }
    this.actualizarBloqueo();
  }

  /** Traduce al inglés el texto en español de un bloque. */
  async traducirCampo(bloque) {
    const texto = this.vista.obtenerTextoEspanol(bloque);
    if (!texto) return this.vista.avisar("Escribe primero el texto en español para poder traducirlo.");

    this.vista.marcarTraduciendo(bloque, true);
    try {
      this.vista.mostrarTraduccion(bloque, await this.modelo.traducirTextoDinamico(texto, "es", "en"));
    } catch (error) {
      // Sin internet, API caída o límite diario agotado
      console.error("No se pudo traducir:", error);
      this.vista.avisar("No se ha podido traducir el texto. Inténtalo más tarde.");
    }
    this.vista.marcarTraduciendo(bloque, false);
  }
}
