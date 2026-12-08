/*
 * Traduce el estado y las acciones de la aplicación a cambios visibles en el
 * HTML. También convierte eventos del navegador (clic, escritura, cierre de
 * diálogo) en llamadas al Controlador. No guarda preferencias ni contiene las
 * reglas que deciden si una acción debe permitirse.
 *
 * VISTA
 *
 * Es la única clase que conoce el HTML. Localiza los elementos, escucha lo
 * que hace la persona y sabe cómo reflejar un resultado en pantalla. Cuando
 * ocurre una acción, avisa al Controlador; no decide cómo guardar datos.
 */
export class Vista {
  /**
   * Frase que se enseña para cada estado. La clave es el "codigo" de la tabla
   * estados de la base de datos; cada frase está en español y en inglés.
   * Están en la Vista porque son textos de presentación, no datos del juego.
   */
  static TEXTOS_ESTADOS = {
    // Categoría: origen_cultural
    desarrollado: { es: "Has nacido en un país desarrollado.", en: "You were born in a developed country." },
    en_desarrollo: { es: "Has nacido en un país en desarrollo.", en: "You were born in a developing country." },
    tercer_mundo: { es: "Has nacido en un país del tercer mundo.", en: "You were born in a third-world country." },
    // Categoría: idioma
    lo_domina: { es: "Dominas el idioma.", en: "You are fluent in the language." },
    lo_esta_aprendiendo: { es: "Estás aprendiendo el idioma.", en: "You are learning the language." },
    no_lo_domina: { es: "No dominas el idioma.", en: "You do not speak the language." },
    // Categoría: religion
    mayoritaria: { es: "Tu religión es mayoritaria.", en: "Your religion is a majority religion." },
    minoritaria: { es: "Tu religión es minoritaria.", en: "Your religion is a minority religion." },
    // Categoría: etnia
    sin_riesgo: { es: "No tienes riesgo de sufrir racismo por tu etnia.", en: "You are not at risk of experiencing racism because of your ethnicity." },
    con_riesgo: { es: "Tienes riesgo de sufrir racismo por tu etnia.", en: "You are at risk of experiencing racism because of your ethnicity." },
    // Categoría: sexo_genero
    sin_limitacion: { es: "No tienes limitación por tu género.", en: "Your gender does not limit you." },
    con_limitacion: { es: "Tu género te pone limitaciones.", en: "Your gender limits you." },
    // Categoría: situacion_administrativa
    regularizada: { es: "Tus papeles están en regla.", en: "Your documents are in order." },
    en_tramite: { es: "Tus papeles están en trámite.", en: "Your documents are being processed." },
    irregular: { es: "Estás en situación irregular.", en: "Your immigration status is irregular." },
  };

    constructor() {
    // Se guardan referencias a los controles de esta página. Como las páginas
    // comparten la Vista, algunos elementos no existen en todas ellas; por eso
    // se comprueba su existencia antes de utilizarlos.
    // La misma Vista se instancia en inicio, vida_generada y saber_mas. Cada
    // página tiene controles distintos; los métodos usan optional chaining
    // (?.) para ignorar de forma segura los controles que no están presentes.
    this.btnEs = document.getElementById("btnEs");
    this.btnEn = document.getElementById("btnEn");
    this.liEs = document.getElementById("idioma-es");
    this.liEn = document.getElementById("idioma-en");
    
    // Corregido para buscar específicamente el diálogo de la lente
    this.dialogoLente = document.querySelector('dialog[aria-labelledby="titulo-lente"]');
    
    this.botonesLente = document.querySelectorAll(".btn-lente");
    this.inputNombre = document.getElementById("input-nombre-partida");
    this.nombreUsuario = document.getElementById("nombre-usuario");
    this.contenedorVida = document.getElementById("contenedor-texto-vida");
    this.botonComenzar = document.querySelector("#section-descripcion button");
    this.btnLanzar = document.getElementById("btn-lanzar-dado");
    
    this.btnAbrirMenu = document.getElementById("btn-abrir-menu");
    this.btnCerrarMenu = document.getElementById("btn-cerrar-menu");
    this.nav = document.getElementById("nav-principal");
    
    this.btnTerminar = document.getElementById("btn-terminar-partida");
    this.dialogoSalida = document.getElementById("dlg-confirmar-salida");
  }

  /**
   * Conecta eventos HTML con métodos del Controlador.
   * Vista -> Controlador: la Vista comunica acciones, el Controlador las procesa.
   */
  enlazarEventos(controlador) {
    // Cada listener delega la decisión al Controlador. Por ejemplo, aquí no
    // se guarda el idioma: solo se informa de que se pulsó el botón inglés.
    this.btnEs?.addEventListener("click", () => controlador.cambiarIdioma("es"));
    this.btnEn?.addEventListener("click", () => controlador.cambiarIdioma("en"));
    this.botonesLente.forEach((boton) => boton.addEventListener("click", () => controlador.abrirSelectorLente()));
    this.dialogoLente?.addEventListener("close", () => controlador.confirmarLente());
    
    this.btnAbrirMenu?.addEventListener("click", () => controlador.alternarMenu());
    this.btnCerrarMenu?.addEventListener("click", () => controlador.alternarMenu());
    
    this.inputNombre?.addEventListener("input", () => controlador.actualizarNombre(this.inputNombre.value));
    this.btnLanzar?.addEventListener("click", (evento) => controlador.continuarPartida(evento));
    this.btnTerminar?.addEventListener("click", () => controlador.terminarPartida());
    this.dialogoSalida?.addEventListener("close", () => controlador.confirmarTerminarPartida());
  }

  alternarMenu() {
    if (!this.nav) return;
    const abierto = this.nav.hidden;
    this.nav.hidden = !abierto;
    if (this.btnAbrirMenu) this.btnAbrirMenu.hidden = abierto;
  }

  /**
   * Presenta los textos traducibles que llevan data-es y data-en. Recorre los
   * elementos de la página, cambia también los placeholders, actualiza lang
   * para el navegador y resalta el idioma seleccionado en el menú.
   */
  aplicarIdioma(idioma) {
    // Los textos toman sus valores de data-es/data-en, y los placeholders de
    // data-es-placeholder/data-en-placeholder. Esto evita pedir traducciones
    // cada vez: cada página ya incluye ambas versiones en el HTML.
    document.querySelectorAll("[data-es][data-en]").forEach((elemento) => {
      elemento.textContent = elemento.dataset[idioma];
    });
    document.querySelectorAll("[data-es-placeholder][data-en-placeholder]").forEach((elemento) => {
      elemento.placeholder = elemento.dataset[`${idioma}Placeholder`];
    });
    document.documentElement.lang = idioma;
    this.liEs?.classList.toggle("boton-deshabilitado", idioma !== "es");
    this.liEn?.classList.toggle("boton-deshabilitado", idioma !== "en");
  }

  /** Refleja en el elemento raíz el modo de color elegido. El CSS usa data-lente. */
  aplicarModoLente(modo) {
    // El CSS define las paletas con selectores :root[data-lente="..."]. Para
    // "original" quitamos data-lente y dejamos que actúen los colores base.
    if (modo === "original") document.documentElement.removeAttribute("data-lente");
    else document.documentElement.dataset.lente = modo;
  }

  /**
   * Marca la opción guardada y abre el diálogo nativo. El valor llega desde
   * el Controlador, que conoce el estado actual mediante el Modelo/DOM.
   */
  abrirSelectorLente(modo) {
    if (!this.dialogoLente) return;
    const opcion = this.dialogoLente.querySelector(`input[name="lente"][value="${modo}"]`);
    if (opcion) opcion.checked = true;
    this.dialogoLente.showModal();
  }

  /**
   * Lee el radio marcado dentro del diálogo. Devuelve undefined si no hay
   * diálogo o selección; el Modelo valida el valor antes de guardarlo.
   */
  obtenerLenteSeleccionado() {
    return this.dialogoLente?.querySelector('input[name="lente"]:checked')?.value;
  }

  /**
   * Escribe el nombre recibido en el encabezado de la página de resultado.
   * textContent trata el nombre como texto, así no se interpreta como HTML.
   */
  mostrarNombre(nombre) {
    if (this.nombreUsuario) this.nombreUsuario.textContent = nombre;
  }

  /** Sustituye lo escrito en el campo por la versión censurada que devuelve el Modelo. */
  mostrarNombreCensurado(nombre) {
    if (this.inputNombre) this.inputNombre.value = nombre;
  }

  /**
   * Da feedback cuando el Controlador bloquea el avance y devuelve el foco al
   * campo para que la persona pueda borrar el contenido y escribir otro nombre.
   */
  mostrarErrorCensura() {
    alert("El nombre contenía una palabra censurada. Borra el nombre y escribe otro para continuar.");
    this.inputNombre?.focus();
  }

  /**
   * Crea un párrafo con data-es y data-en (así aplicarIdioma() también lo
   * traduce) y el texto del idioma actual. textContent evita meter HTML.
   */
  crearParrafo(texto) {
    const parrafo = document.createElement("p");
    parrafo.dataset.es = texto.es;
    parrafo.dataset.en = texto.en;
    parrafo.textContent = document.documentElement.lang === "en" ? texto.en : texto.es;
    return parrafo;
  }

  /**
   * F2.3 - Pinta un párrafo por cada estado de la vida generada. Si un estado
   * no tiene frase en TEXTOS_ESTADOS se enseña su código.
   */
  mostrarVida(vida) {
    this.contenedorVida.replaceChildren(...vida.map((estado) =>
      this.crearParrafo(Vista.TEXTOS_ESTADOS[estado.codigo] ?? { es: estado.codigo, en: estado.codigo })
    ));
  }

  /** Pone un aviso en lugar de la vida y oculta el botón de comenzar y el camino. */
  mostrarAviso(texto) {
    this.contenedorVida.replaceChildren(this.crearParrafo(texto));
    if (this.botonComenzar) this.botonComenzar.hidden = true;
    const camino = document.getElementById("contenedor-imagen-camino");
    if (camino) camino.hidden = true;
  }

  mostrarJuegoNoDisponible() {
    this.mostrarAviso({
      es: "El juego no está disponible porque todavía no está en producción.",
      en: "The game is not in production yet. Please try again later.",
    });
  }

  mostrarErrorVida() {
    this.mostrarAviso({
      es: "No se ha podido generar tu vida. Inténtalo de nuevo más adelante.",
      en: "Your life could not be generated. Please try again later.",
    });
  }

  /**
   * Añade o actualiza el parámetro nombre en el enlace hacia vida_generada.
   * El Controlador solo llama a este método cuando el nombre puede continuar.
   */
  actualizarDestino(nombre) {
    // URL y searchParams codifican correctamente espacios y caracteres
    // especiales; no se concatena el texto manualmente a la dirección.
    const destino = new URL("./vida_generada.html", window.location.href);
    destino.searchParams.set("nombre", nombre.trim());
    return destino.href;
  }
}