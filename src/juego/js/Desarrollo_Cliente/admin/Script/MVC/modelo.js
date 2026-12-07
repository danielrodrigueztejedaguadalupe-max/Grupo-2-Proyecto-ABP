/**
 * MODELO (administración): los datos. No toca el HTML.
 *  - Estado "En producción" y textos sin traducir: se piden a PHP.
 *  - Traducciones: se piden a la API MyMemory (traducirTextoDinamico).
 */
export class Modelo {
  /**
   * Llama a php/index.php?accion=... y devuelve su JSON como objeto.
   * Si se pasan datos, los envía por POST en formato JSON.
   */
  async pedirAPhp(accion, datos) {
    const opciones = datos
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
      : {};
    const respuesta = await fetch(`../../../php/index.php?accion=${accion}`, opciones);
    // fetch no da error con un 404 o un 500, así que se comprueba aquí
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  /** true si el juego está en producción (PHP lee produccion.txt). */
  async obtenerProduccion() {
    const datos = await this.pedirAPhp("comprobarJuego");
    return datos.ok;
  }

  /** Cuántos textos de la BD no tienen todavía el inglés. */
  async contarSinTraducir() {
    const datos = await this.pedirAPhp("contarSinTraducir");
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.sinTraducir;
  }

  /** Guarda el nuevo estado en produccion.txt y devuelve el que ha quedado. */
  async cambiarProduccion(produccion) {
    const datos = await this.pedirAPhp("cambiarProduccion", { produccion });
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.produccion;
  }

  /**
   * Traduce un texto del idioma de origen al idioma elegido usando MyMemory.
   * Ejemplo: traducirTextoDinamico("Hola", "es", "en") → "Hello"
   */
  async traducirTextoDinamico(texto, idiomaOrigen, idiomaDestino) {
    // Si el texto está vacío o ya está en el idioma pedido, se devuelve sin cambios.
    if (!texto || idiomaOrigen === idiomaDestino) return texto;

    // Traducciones manuales para los textos que la API traduce mal.
    // Para añadir una: "texto en español": "texto en inglés",
    if (idiomaDestino === "en") {
      const traduccionesFijas = {
        // "Quiero abrir una cuenta bancaria": "I want to open a bank account",
      };
      if (traduccionesFijas[texto]) return traduccionesFijas[texto];
    }

    // mt=1 y onlyprivate=1 hacen que traduzca la frase exacta y no devuelva
    // una frase "parecida" de su memoria.
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${idiomaOrigen}|${idiomaDestino}&mt=1&onlyprivate=1`;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    if (!datos.responseData.translatedText) throw new Error("La API no devolvió traducción");
    // Quita las etiquetas <g ...> y </g> que a veces añade la API y los espacios sobrantes.
    return datos.responseData.translatedText.replace(/<\/?g\b[^>]*>/gi, "").trim();
  }
}
