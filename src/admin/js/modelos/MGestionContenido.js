// MODELO (administración): datos. No toca el HTML.
export class MGestionContenido {
  // Si se pasan datos, los envía por POST en formato JSON
  async pedirAPhp(accion, datos) {
    const opciones = datos
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
      : {};
    const respuesta = await fetch(`./php/index.php?accion=${accion}`, opciones);
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  async obtenerProduccion() {
    const datos = await this.pedirAPhp("comprobarJuego");
    return datos.ok;
  }

  async contarSinTraducir() {
    const datos = await this.pedirAPhp("contarSinTraducir");
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.sinTraducir;
  }

  async cambiarProduccion(produccion) {
    const datos = await this.pedirAPhp("cambiarProduccion", { produccion });
    if (!datos.ok) throw new Error(datos.mensaje);
    return datos.produccion;
  }

  // Traduce con la API MyMemory
  async traducirTextoDinamico(texto, idiomaOrigen, idiomaDestino) {
    if (!texto || idiomaOrigen === idiomaDestino) return texto;

    // Traducciones manuales para los textos que la API traduce mal
    if (idiomaDestino === "en") {
      const traduccionesFijas = {
        // "Quiero abrir una cuenta bancaria": "I want to open a bank account",
      };
      if (traduccionesFijas[texto]) return traduccionesFijas[texto];
    }

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${idiomaOrigen}|${idiomaDestino}&mt=1&onlyprivate=1`;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    if (!datos.responseData.translatedText) throw new Error("La API no devolvió traducción");
    // Quita las etiquetas <g ...> que a veces añade la API
    return datos.responseData.translatedText.replace(/<\/?g\b[^>]*>/gi, "").trim();
  }
}