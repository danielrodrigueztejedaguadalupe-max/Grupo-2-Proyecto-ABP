/*
 * Contiene el flujo de la aplicación. Recibe avisos de la Vista, consulta o
 * actualiza el Modelo y después pide a la Vista que represente el resultado.
 * Las páginas comparten esta clase; las comprobaciones de elementos existentes
 * se hacen en la Vista porque es ella quien conoce la estructura del HTML.
 *
 *
 * Recibe las acciones que la Vista detecta, consulta o modifica el Modelo y
 * pide a la Vista que muestre el resultado. Aquí se decide el flujo de la
 * aplicación; el Modelo no manipula HTML y la Vista no guarda preferencias.
 */
export class Controlador {
  constructor(modelo, vista) {
    this.modelo = modelo;
    this.vista = vista;
    this.nombreCensurado = false;
  }

  /** Punto de arranque: prepara el modelo, conecta eventos y pinta preferencias. */
  iniciar() {
    // Orden de arranque: preparar la censura, enlazar eventos y restaurar las
    // preferencias. Al final, si esta es vida_generada, pintar el nombre URL.
    this.modelo.inicializar();
    this.vista.enlazarEventos(this);
    this.cambiarIdioma(this.modelo.obtenerIdioma());
    const modo = this.modelo.obtenerModoLente();
    this.vista.aplicarModoLente(modo);
    //if (this.vista.nombreUsuario) this.vista.mostrarNombre(this.modelo.obtenerNombreDeUrl());
    // Solo en vida_generada: generar y mostrar la vida
    if (this.vista.contenedorVida) this.cargarVida();
  }

  /** Actualiza la preferencia del Modelo y luego refresca los textos de la Vista. */
  cambiarIdioma(idioma) {
    // Se persiste primero para que un cambio inmediato de página no lo pierda;
    // luego se actualiza esta página visible.
    this.modelo.guardarIdioma(idioma);
    this.vista.aplicarIdioma(idioma);
  }

  /** Le pide a la Vista abrir el diálogo mostrando el modo actual. */
  abrirSelectorLente() {
    // La Vista necesita el valor actual para marcar el radio correcto al abrir.
    const modo = document.documentElement.dataset.lente || "original";
    this.vista.abrirSelectorLente(modo);
  }

  /** Solo guarda el modo si el diálogo se cerró con el botón "Aplicar". */
  confirmarLente() {
    // El evento "close" ocurre tanto al aplicar como al cancelar. returnValue
    // distingue ambos casos; cancelar no cambia ni la página ni la preferencia.
    if (this.vista.dialogoLente?.returnValue !== "aplicar") return;
    const modo = this.modelo.guardarModoLente(this.vista.obtenerLenteSeleccionado());
    this.vista.aplicarModoLente(modo);
  }

  /**
   * F2.2 y F2.3 - Al abrir vida_generada.html:
   *  1. Pregunta a PHP si el juego está en producción (comprobarJuego).
   *  2. Pide las categorías con sus estados (obtenerEstados).
   *  3. El Modelo elige un estado al azar de cada una y la Vista los muestra.
   * Cualquier fallo (PHP, red, BD) muestra un aviso y el motivo va a la consola.
   */
  async cargarVida() {
    try {
      const juego = await this.pedirAPhp("comprobarJuego");
      if (!juego.ok) return this.vista.mostrarJuegoNoDisponible();

      const datos = await this.pedirAPhp("obtenerEstados");
      if (!datos.ok) throw new Error(datos.mensaje);

      this.vista.mostrarVida(this.modelo.generarVidaAleatoria(datos.categorias));
    } catch (error) {
      console.error("No se pudo generar la vida:", error);
      this.vista.mostrarErrorVida();
    }
  }

  /** Llama a php/index.php?accion=... y devuelve su JSON como objeto. */
  async pedirAPhp(accion) {
    const respuesta = await fetch(`./php/index.php?accion=${accion}`);
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  /** Reenvía al componente de Vista el cambio del menú. */
  alternarMenu() {
    this.vista.alternarMenu();
  }

  /** Filtra el nombre mientras se escribe y recuerda si se detectó una palabra. */
  actualizarNombre(nombre) {
    // AllProfanity.clean devuelve el mismo texto si no encuentra contenido que
    // censurar. Al encontrarlo, se reemplaza el campo y se conserva la marca de
    // censura hasta que la persona borre el campo por completo.
    const limpio = this.modelo.censurarNombre(nombre);
    if (limpio !== nombre) {
      this.nombreCensurado = true;
      this.vista.mostrarNombreCensurado(limpio);
    } else if (!nombre.trim()) {
      this.nombreCensurado = false;
    }
  }

  /**
   * Botón "Lanzar el dado" de index.html: va a vida_generada.html con el
   * nombre en la URL (si el juego no está disponible, lo avisa esa página).
   */
  continuarPartida(evento) {
    evento.preventDefault();
    
    // Comprobación de que el input no está vacío
    const nombrePartida = this.vista.inputNombre?.value.trim();
    if (!nombrePartida) {
      alert("Por favor, escribe un nombre para la partida antes de lanzar el dado.");
      this.vista.inputNombre?.focus();
      return;
    }

    if (this.nombreCensurado) return this.vista.mostrarErrorCensura();
    window.location.href = this.vista.actualizarDestino(nombrePartida);
  }

    /** Abre el diálogo para confirmar que se quiere terminar la partida. */
  terminarPartida() {
    this.vista.dialogoSalida?.showModal();
  }

  /** Si se pulsa "Aceptar" en el diálogo, redirige al inicio. */
  confirmarTerminarPartida() {
    if (this.vista.dialogoSalida?.returnValue === "aceptar") {
      window.location.href = "./index.html";
    }
  }
}
