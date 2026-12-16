import { MGestionContenido } from "./modelos/MGestionContenido.js";
import { MEtapa } from "./modelos/MEtapa.js";
import { MPregunta } from "./modelos/MPregunta.js";
import { MEstados } from "./modelos/MEstados.js";
import { MBarrera } from "./modelos/MBarrera.js";
import { MSesion } from "./modelos/MSesion.js";
import { MAdministrador } from "./modelos/MAdministrador.js";

export class Controlador {


  mSesion = new MSesion();
  mGestionContenido = new MGestionContenido();
  mEtapa = new MEtapa();
  mPregunta = new MPregunta();
  mEstados = new MEstados();
  mBarrera = new MBarrera();
  mAdministrador = new MAdministrador();

  // SESIÓN

  iniciarSesion(usuario, password) {
    return this.mSesion.iniciarSesion(usuario, password);
  }

  cerrarSesion() {
    return this.mSesion.cerrarSesion();
  }

  // en esta carpeta (admin) no hay inicio de sesión: nunca hay nadie dentro, así que se puede borrar a cualquiera
  // (en adminConInicio devuelve el id del usuario que ha entrado, que no se puede borrar a sí mismo)
  async idUsuarioSesion() {
    return null;
  }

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

  // ADMINISTRADORES

  // lista de administradores [{ id, usuario, tipo }, ...] (sin contraseñas)
  obtenerAdministradores() {
    return this.mAdministrador.obtenerAdministradores();
  }

  // crea un administrador; tipo "a" (admin) o "s" (superadmin)
  insertarAdministrador(usuario, password, tipo) {
    return this.mAdministrador.insertarAdministrador({ usuario, password, tipo });
  }

  // password vacía = se deja la que tenía; tipo "a" (admin) o "s" (superadmin)
  modificarAdministrador(id, usuario, password, tipo) {
    return this.mAdministrador.modificarAdministrador({ id, usuario, password, tipo });
  }

  // borra un administrador por su id (PHP no deja borrarse a uno mismo)
  borrarAdministrador(id) {
    return this.mAdministrador.borrarAdministrador({ id });
  }

}
