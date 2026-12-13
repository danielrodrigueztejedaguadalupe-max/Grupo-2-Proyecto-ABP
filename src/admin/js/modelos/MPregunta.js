// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MPregunta {
    // devuelve las preguntas de una etapa, cada una con su array "respuestas"
    async obtenerPreguntasRespuestas(idEtapa) {
        return pedirAPhp("CPreguntasRespuestas", "datosPreguntasRespuestas", null, { idEtapa }); // idEtapa viaja en la URL
    }

    // devuelve las preguntas del backlog (las que no tienen etapa), también con su array "respuestas"
    async obtenerBacklog() {
        return pedirAPhp("CPreguntasRespuestas", "datosBacklog"); // pide el backlog a CPreguntasRespuestas datosBacklog
    }

    // manda a php los cambios (borrar, editar, crear preguntas y editar respuestas) para que los aplique en una transacción
    async aplicarCambios(datos) {
        return pedirAPhp("CPreguntasRespuestas", "aplicarCambios", datos); // los datos viajan por POST en formato JSON
    }
}
