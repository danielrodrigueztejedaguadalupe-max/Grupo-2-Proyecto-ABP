// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MBarrera {
    // devuelve todas las barreras (id y codigo)
    async obtenerBarreras() {
        return pedirAPhp("CBarreras", "datosBarreras"); // pide las barreras a CBarreras datosBarreras
    }
}
