// CONTROLADOR (administración): decide y devuelve datos a las vistas.
import { MGestionContenido } from "./modelos/MGestionContenido.js";
import { MEtapa } from "./modelos/MEtapa.js";
import { MPregunta } from "./modelos/MPregunta.js";
import { MEstados } from "./modelos/MEstados.js";
import { MBarrera } from "./modelos/MBarrera.js";

export class Controlador {


  mGestionContenido = new MGestionContenido();
  mEtapa = new MEtapa();
  mPregunta = new MPregunta();
  mEstados = new MEstados();
  mBarrera = new MBarrera();

  // ----------------- GESTION CONTENIDO --------------------

  obtenerProduccion() {
    return this.mGestionContenido.obtenerProduccion();
  }

  contarSinTraducir() {
    return this.mGestionContenido.contarSinTraducir();
  }

  cambiarProduccion(produccion) {
    return this.mGestionContenido.cambiarProduccion(produccion);
  }

  // Encendido siempre se puede apagar; apagado solo se enciende si está todo traducido
  puedeCambiarProduccion(produccion, sinTraducir) {
    return produccion || sinTraducir === 0;
  }

  traducirAlIngles(texto) {
    return this.mGestionContenido.traducirTextoDinamico(texto, "es", "en");
  }

  // --------------------- ETAPAS ------------------------------

  obtenerEtapas() {
      return this.mEtapa.obtenerEtapas();
  }

  // ------------- PREGUNTAS Y RESPUESTAS --------------------

  obtenerPreguntasRespuestas(idEtapa) {
    return this.mPregunta.obtenerPreguntasRespuestas(idEtapa);
  }

  // ------------------------ ESTADOS ------------------------------

  obtenerEstados() {
    return this.mEstados.obtenerEstados();
  }

  // ------------------------ BARRERAS -----------------------------

  obtenerBarreras() {
    return this.mBarrera.obtenerBarreras();
  }

}