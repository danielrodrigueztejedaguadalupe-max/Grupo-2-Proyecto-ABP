import AllProfanity from "https://esm.sh/allprofanity";

AllProfanity.loadLanguage("spanish");

const MODOS_LENTE = ["original", "protanopia", "deuteranopia", "tritanopia"];

export class MPartida {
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

  censurarNombre(nombre) {
    return AllProfanity.clean(nombre);
  }

  generarVidaAleatoria(categorias) {
    return categorias
      .filter((categoria) => categoria.estados.length > 0)
      .map((categoria) => categoria.estados[Math.floor(Math.random() * categoria.estados.length)]);
  }

  guardarPartida(partida) {
    sessionStorage.setItem("partida", JSON.stringify(partida));
  }

  obtenerPartida() {
    return JSON.parse(sessionStorage.getItem("partida"));
  }

  obtenerProgreso(partida) {
    const estados = partida.vida.map((estado) => estado.id).join(",");
    return this.pedirAPhp(`obtenerPreguntas&estados=${estados}`);
  }

  retrocederPartida() {
    const partida = this.obtenerPartida();
    if (!partida || partida.indice <= 0) return partida;

    partida.camino.pop();
    partida.indice--;
    this.guardarPartida(partida);
    return partida;
  }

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