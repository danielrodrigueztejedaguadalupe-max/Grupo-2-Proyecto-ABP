// CONTROLADOR: decide los pasos y devuelve datos a las vistas.
// No toca el HTML ni hace fetch.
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

  // Devuelve la vida sorteada, o null si el juego no está en producción
  async generarVida() {
    const juego = await this.modelo.comprobarJuego();
    if (!juego.ok) return null;

    const datos = await this.modelo.obtenerEstados();
    if (!datos.ok) throw new Error(datos.mensaje);

    return this.modelo.generarVidaAleatoria(datos.categorias);
  }
}