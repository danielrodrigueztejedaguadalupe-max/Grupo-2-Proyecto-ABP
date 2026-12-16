import { MGestionContenido } from "./modelos/MGestionContenido.js";
import { MEtapa } from "./modelos/MEtapa.js";
import { MPregunta } from "./modelos/MPregunta.js";
import { MEstados } from "./modelos/MEstados.js";
import { MBarrera } from "./modelos/MBarrera.js";
import { MUsuario } from "./modelos/MUsuario.js";
import { MSesion } from "./modelos/MSesion.js";

export class Controlador {


  mGestionContenido = new MGestionContenido();
  mEtapa = new MEtapa();
  mPregunta = new MPregunta();
  mEstados = new MEstados();
  mBarrera = new MBarrera();
  mUsuario = new MUsuario();
  mSesion = new MSesion();

  // GESTION CONTENIDO

  obtenerProduccion() {
    return this.mGestionContenido.obtenerProduccion();
  }

  contarSinTraducir() {
    return this.mGestionContenido.contarSinTraducir();
  }

  cambiarProduccion(produccion) {
    return this.mGestionContenido.cambiarProduccion(produccion);
  }

  obtenerMensajes() {
    return this.mGestionContenido.obtenerMensajes();
  }

  // Encendido siempre se puede apagar; apagado solo se enciende si está todo traducido
  puedeCambiarProduccion(produccion, sinTraducir) {
    return produccion || sinTraducir === 0;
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

  iniciarSesion(usuario, password) {
    return this.mSesion.iniciarSesion(usuario, password);
  }

  cerrarSesion() {
    return this.mSesion.cerrarSesion();
  }

  obtenerUsuarios() {
    return this.mUsuario.obtenerUsuarios();
  }

  crearUsuario(datos) {
    return this.mUsuario.crearUsuario(datos);
  }

  editarUsuario(datos) {
    return this.mUsuario.editarUsuario(datos);
  }

  borrarUsuario(id) {
    return this.mUsuario.borrarUsuario(id);
  }

}
