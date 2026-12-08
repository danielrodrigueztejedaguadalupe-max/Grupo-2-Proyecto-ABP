// CONTROLADOR (administración): decide y devuelve datos a las vistas.
import { MGestionContenido } from "./modelos/MGestionContenido.js";

export class Controlador {
  modelo = new MGestionContenido();

  obtenerProduccion() {
    return this.modelo.obtenerProduccion();
  }

  contarSinTraducir() {
    return this.modelo.contarSinTraducir();
  }

  cambiarProduccion(produccion) {
    return this.modelo.cambiarProduccion(produccion);
  }

  // Encendido siempre se puede apagar; apagado solo se enciende si está todo traducido
  puedeCambiarProduccion(produccion, sinTraducir) {
    return produccion || sinTraducir === 0;
  }

  traducirAlIngles(texto) {
    return this.modelo.traducirTextoDinamico(texto, "es", "en");
  }
}