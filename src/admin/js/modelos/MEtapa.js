// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MEtapa {
    // devuelve todas las etapas
    async obtenerEtapas() {
        return pedirAPhp("CEtapa", "datosEtapas"); // pide las etapas a CEtapa datosEtapas
    }
    
    // manda a php las tres listas (borrar, editar, crear) para que las aplique en una transacción
    async aplicarCambios(datos) {
        return pedirAPhp("CEtapa", "aplicarCambios", datos); // pide a CEtapa aplicarCambios con los datos por POST
    }
}
