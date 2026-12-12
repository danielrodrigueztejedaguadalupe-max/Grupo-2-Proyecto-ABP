// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MPregunta {
    // devuelve las preguntas de una etapa, cada una con su array "respuestas"
    async obtenerPreguntasRespuestas(idEtapa) {
        return pedirAPhp("CPreguntasRespuestas", "datosPreguntasRespuestas", null, { idEtapa }); // idEtapa viaja en la URL
    }
}
