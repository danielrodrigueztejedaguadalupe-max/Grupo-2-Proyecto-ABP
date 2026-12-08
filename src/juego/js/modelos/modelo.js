/*
 * Aquí viven los datos y las operaciones que no dependen de cómo está dibujada
 * la página: preferencias de idioma y color, lectura del nombre de la URL y
 * censura del nombre. Usa localStorage para conservar preferencias entre
 * páginas y sesiones. No accede a botones, campos ni otros elementos HTML.
 */
import AllProfanity from "https://esm.sh/allprofanity";

/*
 * Guarda y consulta los datos que necesita la aplicación. No busca elementos
 * HTML ni registra eventos: esas tareas pertenecen a la Vista. El Controlador
 * llama a estos métodos cuando una interacción del usuario requiere datos.
 */
export class Modelo {
  constructor() {
    // Lista blanca de modos aceptados. Así no se guarda ni aplica un valor
    // arbitrario en el atributo que luego interpreta el CSS.
    this.modosLente = ["original", "protanopia", "deuteranopia", "tritanopia"];
    this.filtroCensura = AllProfanity;
  }

  /**
   * Prepara AllProfanity para reconocer palabras en español. Se ejecuta al
   * iniciar la aplicación, antes de que el Controlador solicite censurar texto.
   */
  inicializar() {
    this.filtroCensura.loadLanguage("spanish");
  }

  /**
   * Lee la clave "idioma" del almacenamiento del navegador. Si solo encuentra
   * el valor inglés devuelve "en"; en cualquier otro caso devuelve "es" para
   * que la aplicación siempre arranque con un idioma conocido.
   */
  obtenerIdioma() {
    return localStorage.getItem("idioma") === "en" ? "en" : "es";
  }

  /** Guarda "es" o "en" para restaurar el idioma en la siguiente página. */
  guardarIdioma(idioma) {
    localStorage.setItem("idioma", idioma);
  }

  /**
   * Recupera la preferencia del selector de daltonismo. La validación también
   * cubre valores antiguos o manipulados; y el try/catch permite seguir con el
   * modo original si el navegador no permite acceder a localStorage.
   */
  obtenerModoLente() {
    try {
      const modo = localStorage.getItem("lente-daltonismo") || "original";
      return this.modosLente.includes(modo) ? modo : "original";
    } catch {
      return "original";
    }
  }

  /**
   * Valida la opción antes de guardarla. Devuelve el modo validado para que el
   * Controlador aplique exactamente el mismo valor que queda almacenado.
   */
  guardarModoLente(modo) {
    const modoValido = this.modosLente.includes(modo) ? modo : "original";
    try { localStorage.setItem("lente-daltonismo", modoValido); } catch {}
    return modoValido;
  }

  /*
   * Pasa el valor escrito por la persona al filtro y devuelve el resultado.
   * El Modelo solo calcula el texto limpio; el Controlador decide qué hacer
   * cuando detecta una diferencia y la Vista lo muestra en el campo.
   */
  censurarNombre(nombre) {
    return this.filtroCensura.clean(nombre);
  }

  /*
   * Lee ?nombre=... de la dirección actual. URLSearchParams decodifica el
   * parámetro; si no está presente se devuelve una cadena vacía.
   */
  obtenerNombreDeUrl() {
    return new URLSearchParams(window.location.search).get("nombre") || "";
  }

  /**
   * F2.2 - Elige al azar un estado de cada categoría que devuelve PHP.
   * Math.random() da un decimal entre 0 y 1; multiplicado por el número de
   * estados y redondeado hacia abajo da una posición válida (con 3: 0, 1 o 2).
   * Devuelve los estados elegidos: [{ id: 2, codigo: "en_desarrollo" }, ...]
   */
  generarVidaAleatoria(categorias) {
    return categorias
      .filter((categoria) => categoria.estados.length > 0) // sin estados no hay sorteo
      .map((categoria) => categoria.estados[Math.floor(Math.random() * categoria.estados.length)]);
  }
}
