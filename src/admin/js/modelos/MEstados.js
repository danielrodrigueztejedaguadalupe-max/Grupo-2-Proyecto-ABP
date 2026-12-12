// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MEstados {
    // devuelve todos los estados, cada uno con el código de su categoría (id, codigoEstado, idCategoria, codigoCategoria)
    async obtenerEstados() {
        return pedirAPhp("CEstados", "datosEstados"); // pide los estados a CEstados datosEstados
    }
}
