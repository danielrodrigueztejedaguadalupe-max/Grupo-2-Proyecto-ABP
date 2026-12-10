// MODELO (administración): datos. No toca el HTML.
export class MEtapa {
    // Si se pasan datos, los envía por POST en formato JSON
    // (accion es el metodo)
    async pedirAPhp(controlador,accion,datos) {
        const opciones = datos
            ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
            : {};
        const respuesta = await fetch(`./php/index.php?accion=${accion}&controlador=${controlador}`, opciones);
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
        return respuesta.json();
    }

    //Igualar al modo de tratar la peticio a index de juego
    /*async mandarAPhp(accion,datos){
        const opciones = datos
            ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }
            : {};
        const respuesta = await fetch(`./php/index.php?accion=${accion}`, opciones);
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
        return respuesta.json();
    }*/

    async obtenerEtapas() {
        const datos = await this.pedirAPhp("CEtapa","datosEtapas");
        return datos;
    }
    //Mas cositas en otro momento...
}