import AllProfanity from "https://esm.sh/allprofanity"; // librería externa que tapa las palabrotas

// el español no viene cargado por defecto, hay que añadirlo
AllProfanity.loadLanguage("spanish");

const MODOS_LENTE = ["original", "protanopia", "deuteranopia", "tritanopia"];
const TAMANOS_LETRA = ["pequeño", "normal", "grande"];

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

  obtenerTamanoLetra() {
    const tamano = localStorage.getItem("tamano-letra");
    return TAMANOS_LETRA.includes(tamano) ? tamano : "normal";
  }

  guardarTamanoLetra(tamano) {
    const tamanoValido = TAMANOS_LETRA.includes(tamano) ? tamano : "normal";
    localStorage.setItem("tamano-letra", tamanoValido);
    return tamanoValido;
  }

  censurarNombre(nombre) {
    return AllProfanity.clean(nombre);
  }

  // devuelve un estado al azar de cada categoría
  // categorias (la lista que manda PHP, cada una con sus estados dentro)
  generarVidaAleatoria(categorias) {
    return categorias
      .filter((categoria) => categoria.estados.length > 0) // una categoría sin estados se salta
      .map((categoria) => categoria.estados[Math.floor(Math.random() * categoria.estados.length)]);
  }

  // la partida va en sessionStorage: dura hasta que se cierra la pestaña y solo guarda texto, por eso se pasa a JSON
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

  // pide las preguntas a PHP mandando los ids de los estados de la vida ("2,5,8...")
  obtenerProgreso(partida) {
    const estados = partida.vida.map((estado) => estado.id).join(",");
    return this.pedirAPhp(`obtenerPreguntas&estados=${estados}`);
  }

  // quita la última respuesta y vuelve a la pregunta anterior
  retrocederPartida() {
    const partida = this.obtenerPartida();
    if (!partida || partida.indice <= 0) return partida;

    partida.camino.pop();
    partida.indice--;
    this.guardarPartida(partida);
    return partida;
  }

  /* Petición Php, tanto para mandar como para recibir */
  async pedirAPhp(accion, datos = null) {
    const opciones = {};

    // Si le pasas datos, configura la petición como POST en formato JSON
    if (datos !== null) {
      opciones.method = "POST",
      opciones.headers = {"Content-Type": "application/json"},
      opciones.body = JSON.stringify(datos)
    }

    const respuesta = await fetch(`./php/index.php?controlador=CPartida&accion=${accion}`, opciones);
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  comprobarJuego() {
    return this.pedirAPhp("comprobarJuego");
  }

  obtenerEstados() {
    return this.pedirAPhp("obtenerEstados");
  }

  obtenerPartidas() {
    return this.pedirAPhp("obtenerPartidas");
  }

  /* Guardar partida en BBDD */
  insertarPartida(datosPartida) {
    //console.log(datosPartida);
    return this.pedirAPhp("guardarPartida", datosPartida);
  }
  /* Marcar como guardado para evitar que se inserte varias veces al refrescar */
  marcarPartidaGuardada() {
    const partida = this.obtenerPartida();
    partida.guardado = true;
    this.guardarPartida(partida); // este guardarPartida es el de sessionStorage
  }
}