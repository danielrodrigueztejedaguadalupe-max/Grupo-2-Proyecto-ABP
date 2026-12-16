// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MGestionContenido {
  // devuelve true si el juego está en producción
  async obtenerProduccion() {
    const datos = await pedirAPhp("CGestionContenido", "comprobarJuego"); // en "ok" viene el estado
    return datos.ok;
  }

  // devuelve cuántos textos tienen el inglés vacío
  async contarSinTraducir() {
    const datos = await pedirAPhp("CGestionContenido", "contarSinTraducir");
    if (!datos.ok) throw new Error(datos.mensaje); // si PHP no pudo contarlos, lanza el error
    return datos.sinTraducir;
  }

  // enciende o apaga la producción y devuelve el estado que ha quedado
  async cambiarProduccion(produccion) {
    const datos = await pedirAPhp("CGestionContenido", "cambiarProduccion", { produccion }); // produccion viaja por POST
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.produccion;
  }

  async obtenerMensajes() {
    const datos = await pedirAPhp("CGestionContenido", "mensajesMantenimiento");
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.mensajes;
  }

  // traduce con la API MyMemory
  async traducirTextoDinamico(texto, idiomaOrigen, idiomaDestino) {
    if (!texto || idiomaOrigen === idiomaDestino) return texto; // si no hay texto o los idiomas coinciden, no hay nada que traducir

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${idiomaOrigen}|${idiomaDestino}&mt=1&onlyprivate=1`;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    if (!datos.responseData.translatedText) throw new Error("La API no devolvió traducción");
    // quita las etiquetas <g ...> que a veces añade la API
    return datos.responseData.translatedText.replace(/<\/?g\b[^>]*>/gi, "").trim();
  }
}
