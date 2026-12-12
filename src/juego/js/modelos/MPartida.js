import AllProfanity from "https://esm.sh/allprofanity";

/* Cargar idioma del censurador */
AllProfanity.loadLanguage("spanish");

/* Modos de lente permitidos */
const MODOS_LENTE = ["original", "protanopia", "deuteranopia", "tritanopia"];

export class MPartida {

  /* Idioma guardado */
  obtenerIdioma() {
    return localStorage.getItem("idioma") === "en" ? "en" : "es";
  }

  guardarIdioma(idioma) {
    localStorage.setItem("idioma", idioma);
  }

  /* Modo de lente guardado */
  obtenerModoLente() {
    const modo = localStorage.getItem("lente-daltonismo");
    return MODOS_LENTE.includes(modo) ? modo : "original";
  }

  guardarModoLente(modo) {
    const modoValido = MODOS_LENTE.includes(modo) ? modo : "original";
    localStorage.setItem("lente-daltonismo", modoValido);
    return modoValido;
  }

  /* Censurar nombre */
  censurarNombre(nombre) {
    return AllProfanity.clean(nombre);
  }

  /* Generar vida aleatoria a partir de categorías */
  generarVidaAleatoria(categorias) {
    return categorias
      .filter((categoria) => categoria.estados.length > 0)
      .map((categoria) => categoria.estados[Math.floor(Math.random() * categoria.estados.length)]);
  }

  /* Guardar / obtener partida en sessionStorage */
  guardarPartida(partida) {
    sessionStorage.setItem("partida", JSON.stringify(partida));
  }

  guardarEstadisticasPartida(estadisticas) {
    sessionStorage.setItem("estadisticas", JSON.stringify(estadisticas));
  }

  obtenerEstadisticasPartida() {
    return JSON.parse(sessionStorage.getItem("estadisticas"));
  }

  obtenerPartida() {
    return JSON.parse(sessionStorage.getItem("partida"));
  }

  limpiarInfoPartidaYEstadistica() {
    sessionStorage.removeItem("partida");
    sessionStorage.removeItem("estadisticas");
  }

  /* Obtener progreso de la partida (preguntas según estados) */
  obtenerProgreso(partida) {
    const estados = partida.vida.map((estado) => estado.id).join(",");
    return this.pedirAPhp(`obtenerPreguntas&estados=${estados}`);
  }

  /* Retroceder una respuesta */
  retrocederPartida() {
    const partida = this.obtenerPartida();
    if (!partida || partida.indice <= 0) return partida;

    partida.camino.pop();
    partida.indice--;
    this.guardarPartida(partida);
    return partida;
  }

  /* Petición genérica al PHP */
  async pedirAPhp(accion) {
    const respuesta = await fetch(`./php/index.php?accion=${accion}`);
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  /* Comprobar si el juego está en producción */
  comprobarJuego() {
    return this.pedirAPhp("comprobarJuego");
  }

  /* Obtener estados de la base de datos */
  obtenerEstados() {
    return this.pedirAPhp("obtenerEstados");
  }
}