// MODELO (administración): datos. No toca el HTML.
export class MPregunta {
    // Igual que en MEtapa, pero admite "parametros" para añadirlos a la URL (ej: { idEtapa: 2 })
    // Si se pasan datos, los envía por POST en formato JSON
    async pedirAPhp(controlador,accion,datos,parametros = {}) {
        const opciones = datos
            ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
            : {};
        const consulta = new URLSearchParams({ accion, controlador, ...parametros }); // monta "accion=..&controlador=..&idEtapa=.." escapando los valores
        const respuesta = await fetch(`./php/index.php?${consulta}`, opciones);
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
        return respuesta.json();
    }

    // Devuelve las preguntas de una etapa, cada una con su array "respuestas"
    async obtenerPreguntasRespuestas(idEtapa) {
        const datos = await this.pedirAPhp("CPreguntasRespuestas","datosPreguntasRespuestas",null,{ idEtapa });
        return datos;
    }
}