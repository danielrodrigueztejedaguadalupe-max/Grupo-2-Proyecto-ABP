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

  // GESTION CONTENIDO

  obtenerProduccion() {
    return this.mGestionContenido.obtenerProduccion();
  }

  comprobarAvisos() {
    return this.mGestionContenido.comprobarAvisos();
  }

  cambiarProduccion(produccion) {
    return this.mGestionContenido.cambiarProduccion(produccion);
  }

  // true si alguno de los avisos tiene al menos un elemento (avisos es el objeto de comprobarAvisos, con una lista por aviso; null = no se ha podido comprobar)
  hayErrores(avisos) {
    if (avisos === null) return null; // desconocido
    return Object.values(avisos).some(lista => lista.length > 0); // lista es cada array de elementos
  }

  // Encendido siempre se puede apagar; apagado solo se enciende si no hay ningún error (con null, sin comprobar, no se puede)
  puedeCambiarProduccion(produccion, hayErrores) {
    return produccion || hayErrores === false;
  }

  traducirAlIngles(texto) {
    return this.mGestionContenido.traducirTextoDinamico(texto, "es", "en");
  }

  // ETAPAS

  aplicarCambiosEtapas(datos) {
    return this.mEtapa.aplicarCambios(datos);
  }

  obtenerEtapas() {
      return this.mEtapa.obtenerEtapas();
  }

  // PREGUNTAS Y RESPUESTAS

  obtenerPreguntasRespuestas(idEtapa) {
    return this.mPregunta.obtenerPreguntasRespuestas(idEtapa);
  }

  obtenerBacklogPreguntas() {
    return this.mPregunta.obtenerBacklog();
  }

  aplicarCambiosPreguntas(datos) {
    return this.mPregunta.aplicarCambios(datos);
  }

  // ESTADOS

  obtenerEstados() {
    return this.mEstados.obtenerEstados();
  }

  // BARRERAS

  obtenerBarreras() {
    return this.mBarrera.obtenerBarreras();
  }

}
