// MODELO (administración): datos. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MEtapa {
    //Igualar al modo de tratar la peticio a index de juego
    /*async mandarAPhp(accion,datos){
        const opciones = datos
            ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
            : {};
        const respuesta = await fetch(`./php/index.php?accion=${accion}`, opciones);
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
        return respuesta.json();
    }*/

    // devuelve todas las etapas
    async obtenerEtapas() {
        return pedirAPhp("CEtapa", "datosEtapas"); // pide las etapas a CEtapa datosEtapas
    }
    //Mas cositas en otro momento...
}
