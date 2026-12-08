// MODELO: datos (localStorage, censura, sorteo y peticiones a PHP). No toca el HTML.
import AllProfanity from "https://esm.sh/allprofanity";

// Se ejecuta una sola vez, al cargar el módulo
AllProfanity.loadLanguage("spanish");

const MODOS_LENTE = ["original", "protanopia", "deuteranopia", "tritanopia"];

export class MPartida {
  // ---------- Preferencias ----------
  obtenerIdioma() {
    return localStorage.getItem("idioma") === "en" ? "en" : "es";
  }

  guardarIdioma(idioma) {
    localStorage.setItem("idioma", idioma);
  }

  obtenerModoLente() {
    const modo = localStorage.getItem("lente-daltonismo");
    return MODOS_LENTE.includes(modo) ? modo : "original";
  }

  guardarModoLente(modo) {
    const modoValido = MODOS_LENTE.includes(modo) ? modo : "original";
    localStorage.setItem("lente-daltonismo", modoValido);
    return modoValido;
  }

  // ---------- Nombre y sorteo ----------
  censurarNombre(nombre) {
    return AllProfanity.clean(nombre);
  }

  // Elige al azar un estado de cada categoría
  generarVidaAleatoria(categorias) {
    return categorias
      .filter((categoria) => categoria.estados.length > 0)
      .map((categoria) => categoria.estados[Math.floor(Math.random() * categoria.estados.length)]);
  }

  // ---------- Peticiones a PHP ----------
  // La ruta parte de la carpeta del HTML, no de la de este archivo
  async pedirAPhp(accion) {
    const respuesta = await fetch(`./php/index.php?accion=${accion}`);
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  comprobarJuego() {
    return this.pedirAPhp("comprobarJuego");
  }

  obtenerEstados() {
    return this.pedirAPhp("obtenerEstados");
  }
}