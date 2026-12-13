import { MPartida } from "./modelos/MPartida.js";

export class Controlador {
  modelo = new MPartida();

  /* Idioma */
  obtenerIdioma() {
    return this.modelo.obtenerIdioma();
  }

  guardarIdioma(idioma) {
    this.modelo.guardarIdioma(idioma);
  }

  /* Modo de lente */
  obtenerModoLente() {
    return this.modelo.obtenerModoLente();
  }

  guardarModoLente(modo) {
    return this.modelo.guardarModoLente(modo);
  }

  /* Censurar nombre */
  censurarNombre(nombre) {
    return this.modelo.censurarNombre(nombre);
  }

  comprobarJuego() {
    return this.modelo.comprobarJuego();
  }

  /* Generar vida (comprueba juego y obtiene estados) */
  async generarVida() {
    const juego = await this.modelo.comprobarJuego();
    if (!juego.ok) return null;

    const datos = await this.modelo.obtenerEstados();
    if (!datos.ok) throw new Error(datos.mensaje);

    return this.modelo.generarVidaAleatoria(datos.categorias);
  }

  /* Crear partida nueva */
  crearPartida(nombre, vida) {
    this.modelo.guardarPartida({ nombre, vida, indice: 0, camino: [] });
  }

  /* Obtener partida actual */
  obtenerPartida() {
    return this.modelo.obtenerPartida();
  }

  /* Almacenar estadísticas partida */
  guardarEstadisticas(estadisticas) {
    this.modelo.guardarEstadisticasPartida(estadisticas);
  }
  
  obtenerEstadisticas() {
    return this.modelo.obtenerEstadisticasPartida();
  }

  /* Obtener progreso de la partida */
  async obtenerProgreso() {
    const partida = this.modelo.obtenerPartida();
    if (!partida) throw new Error("Primero hay que lanzar el dado");

    const datos = await this.modelo.obtenerProgreso(partida);
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos;
  }

  /* Guardar respuesta y avanzar índice */
  guardarRespuesta(idPregunta, numRespuesta) {
    const partida = this.modelo.obtenerPartida();
    if (numRespuesta !== null) partida.camino.push({ idPregunta, numRespuesta });
    partida.indice++;
    this.modelo.guardarPartida(partida);
    return partida.indice;
  }

  /* Retroceder respuesta */
  retrocederRespuesta() {
    return this.modelo.retrocederPartida();
  }

  /* Eliminar registro de Partida y Estadistica de Session Storage*/
  limpiarInfoPartidaYEstadistica(){
    this.modelo.limpiarInfoPartidaYEstadistica();
  }
}