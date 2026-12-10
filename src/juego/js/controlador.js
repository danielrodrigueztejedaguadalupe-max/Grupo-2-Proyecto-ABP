import { MPartida } from "./modelos/MPartida.js";

export class Controlador {
  modelo = new MPartida();

  obtenerIdioma() {
    return this.modelo.obtenerIdioma();
  }

  guardarIdioma(idioma) {
    this.modelo.guardarIdioma(idioma);
  }

  obtenerModoLente() {
    return this.modelo.obtenerModoLente();
  }

  guardarModoLente(modo) {
    return this.modelo.guardarModoLente(modo);
  }

  censurarNombre(nombre) {
    return this.modelo.censurarNombre(nombre);
  }

  async generarVida() {
    const juego = await this.modelo.comprobarJuego();
    if (!juego.ok) return null;

    const datos = await this.modelo.obtenerEstados();
    if (!datos.ok) throw new Error(datos.mensaje);

    return this.modelo.generarVidaAleatoria(datos.categorias);
  }

  crearPartida(nombre, vida) {
    this.modelo.guardarPartida({ nombre, vida, indice: 0, camino: [] });
  }

  obtenerPartida() {
    return this.modelo.obtenerPartida();
  }

  async obtenerProgreso() {
    const partida = this.modelo.obtenerPartida();
    if (!partida) throw new Error("Primero hay que lanzar el dado");

    const datos = await this.modelo.obtenerProgreso(partida);
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos;
  }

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
}