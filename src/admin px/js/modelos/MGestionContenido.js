// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

// crea el error de "sin cupo en la API"; las vistas miran error.cupoAgotado para avisar del motivo
function crearErrorCupoAgotado() {
  const error = new Error("Se ha agotado el límite diario de la API de traducción");
  error.cupoAgotado = true;
  return error;
}

export class MGestionContenido {
  // devuelve true si el juego está en producción
  async obtenerProduccion() {
    const datos = await pedirAPhp("CGestionContenido", "comprobarJuego"); // en "ok" viene el estado
    return datos.ok;
  }

  // devuelve un objeto con la lista de elementos de cada aviso (etapasSinTraducir, preguntasSinTraducir, respuestasSinTraducir, etapasSinPreguntas, preguntasSinRespuestasCompletas, preguntasSinInclusionTotal)
  async comprobarAvisos() {
    const datos = await pedirAPhp("CGestionContenido", "comprobarAvisos");
    if (!datos.ok) throw new Error(datos.mensaje); // si PHP no pudo comprobarlos, lanza el error
    return datos.avisos;
  }

  // enciende o apaga la producción y devuelve el estado que ha quedado
  async cambiarProduccion(produccion) {
    const datos = await pedirAPhp("CGestionContenido", "cambiarProduccion", { produccion }); // produccion viaja por POST
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.produccion;
  }

  // traduce con la API MyMemory
  // La API no dice cuántos caracteres quedan; solo avisa cuando ya no queda cupo (5.000 caracteres al día, por IP). Ese aviso llega
  // dentro del campo de la traducción, así que si no se detecta aquí acabaría escrito en el input en inglés.
  // Si algo falla lanza un Error (con error.cupoAgotado = true cuando es por falta de cupo)
  async traducirTextoDinamico(texto, idiomaOrigen, idiomaDestino) {
    if (!texto || idiomaOrigen === idiomaDestino) return texto; // si no hay texto o los idiomas coinciden, no hay nada que traducir

    if (new TextEncoder().encode(texto).length > 500) throw new Error("El texto supera los 500 bytes que admite la API"); // una tilde ocupa 2 bytes, por eso se cuentan bytes y no letras

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${idiomaOrigen}|${idiomaDestino}&mt=1&onlyprivate=1&de=eljuegodeldado@gmail.com`;
    const respuesta = await fetch(url);
    if (respuesta.status === 429) throw crearErrorCupoAgotado(); // error HTTP de demasiadas peticiones; se mira antes de leer el JSON porque ese error puede venir sin JSON
    
    const datos = await respuesta.json();
    const traduccion = datos.responseData?.translatedText ?? ""; // ?. evita el error si responseData no viene

    // sin cupo: la API también lo marca dentro del JSON, se comprueban las tres formas
    if (Number(datos.responseStatus) === 429 || datos.quotaFinished === true || /^MYMEMORY WARNING/i.test(traduccion)) throw crearErrorCupoAgotado();
    if (!respuesta.ok || Number(datos.responseStatus) !== 200) throw new Error(datos.responseDetails || `Error de la API (${datos.responseStatus ?? respuesta.status})`); // cualquier otra respuesta que no sea un 200
    if (!traduccion) throw new Error("La API no devolvió traducción");

    // quita las etiquetas <g ...> que a veces añade la API
    return traduccion.replace(/<\/?g\b[^>]*>/gi, "").trim();
  }
}
