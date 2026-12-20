import { MGestionContenido } from "./modelos/MGestionContenido.js";
import { MEtapa } from "./modelos/MEtapa.js";
import { MPregunta } from "./modelos/MPregunta.js";
import { MEstados } from "./modelos/MEstados.js";
import { MBarrera } from "./modelos/MBarrera.js";
import { MSesion } from "./modelos/MSesion.js";
import { MAdministrador } from "./modelos/MAdministrador.js";
import { MLetra } from "./modelos/MLetra.js";

export class Controlador {


  mGestionContenido = new MGestionContenido();
  mEtapa = new MEtapa();
  mPregunta = new MPregunta();
  mEstados = new MEstados();
  mBarrera = new MBarrera();
  mSesion = new MSesion();
  mAdministrador = new MAdministrador();
  mLetra = new MLetra();

  // TAMAÑO DE LETRA

  obtenerTamanoLetra() {
    return this.mLetra.obtenerTamanoLetra();
  }

  guardarTamanoLetra(tamano) {
    return this.mLetra.guardarTamanoLetra(tamano);
  }

  // SESIÓN

  iniciarSesion(usuario, password) {
    return this.mSesion.iniciarSesion(usuario, password);
  }

  cerrarSesion() {
    return this.mSesion.cerrarSesion();
  }

  // true si quien ha entrado es superadministrador (tipo "s")
  async esSuperadministrador() {
    const sesion = await this.mSesion.obtenerSesion();
    return sesion.ok === true && sesion.tipo === "s";
  }

  // id del administrador que ha entrado (null si no hay sesión)
  async idUsuarioSesion() {
    const sesion = await this.mSesion.obtenerSesion();
    return sesion.ok === true ? sesion.id : null;
  }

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

  // ADMINISTRADORES

  obtenerAdministradores() {
    return this.mAdministrador.obtenerAdministradores();
  }

  insertarAdministrador(usuario, password, tipo) {
    return this.mAdministrador.insertarAdministrador({ usuario, password, tipo });
  }

  modificarAdministrador(id, usuario, password, tipo) {
    return this.mAdministrador.modificarAdministrador({ id, usuario, password, tipo });
  }

  borrarAdministrador(id) {
    return this.mAdministrador.borrarAdministrador({ id });
  }

}
