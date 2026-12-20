import { MPartida } from "./modelos/MPartida.js";

export class Controlador {
  modelo = new MPartida();

  // idioma
  obtenerIdioma() {
    return this.modelo.obtenerIdioma();
  }

  guardarIdioma(idioma) {
    this.modelo.guardarIdioma(idioma);
  }

  // modo de lente
  obtenerModoLente() {
    return this.modelo.obtenerModoLente();
  }

  guardarModoLente(modo) {
    return this.modelo.guardarModoLente(modo);
  }

  // tamaño de letra
  obtenerTamanoLetra() {
    return this.modelo.obtenerTamanoLetra();
  }

  guardarTamanoLetra(tamano) {
    return this.modelo.guardarTamanoLetra(tamano);
  }

  censurarNombre(nombre) {
    return this.modelo.censurarNombre(nombre);
  }

  comprobarJuego() {
    return this.modelo.comprobarJuego();
  }

  // devuelve la vida que sale del dado, o null si el juego no está en producción
  async generarVida() {
    const juego = await this.modelo.comprobarJuego();
    if (!juego.ok) return null;

    const datos = await this.modelo.obtenerEstados();
    if (!datos.ok) throw new Error(datos.mensaje);

    return this.modelo.generarVidaAleatoria(datos.categorias);
  }

  async obtenerCategorias(){
    const datos = await this.modelo.obtenerEstados();
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.categorias;
  }

  // la partida se guarda en el navegador: indice es la pregunta por la que va y camino las respuestas elegidas
  crearPartida(nombre, vida) {
    this.modelo.guardarPartida({ nombre, vida, indice: 0, camino: [] });
  }

  obtenerPartida() {
    return this.modelo.obtenerPartida();
  }

  guardarEstadisticas(estadisticas) {
    this.modelo.guardarEstadisticasPartida(estadisticas);
  }
  
  obtenerEstadisticas() {
    return this.modelo.obtenerEstadisticasPartida();
  }

  /* Guardar partida en sí, e impedir que se vuelva a guardar si se refresca la página */
  guardarPartida(datosPartida){
    return this.modelo.insertarPartida(datosPartida);
  }

  marcarPartidaGuardada() {
  this.modelo.marcarPartidaGuardada();
}

  // pide las preguntas con sus respuestas ya bloqueadas o no según la vida de la partida actual
  async obtenerProgreso() {
    const partida = this.modelo.obtenerPartida();
    if (!partida) throw new Error("Primero hay que lanzar el dado");

    const datos = await this.modelo.obtenerProgreso(partida);
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos;
  }

  // guarda la respuesta elegida y devuelve el índice de la siguiente pregunta
  // idPregunta (la pregunta contestada), numRespuesta (la respuesta elegida)
  guardarRespuesta(idPregunta, numRespuesta) {
    const partida = this.modelo.obtenerPartida();
    if (numRespuesta !== null) partida.camino.push({ idPregunta, numRespuesta });
    partida.indice++;
    this.modelo.guardarPartida(partida);
    return partida.indice;
  }

  retrocederRespuesta() {
    return this.modelo.retrocederPartida();
  }

  async obtenerPartidas() {
    const datos = await this.modelo.obtenerPartidas();
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.partidas;
  }

  limpiarInfoPartidaYEstadistica(){
    this.modelo.limpiarInfoPartidaYEstadistica();
  }
}