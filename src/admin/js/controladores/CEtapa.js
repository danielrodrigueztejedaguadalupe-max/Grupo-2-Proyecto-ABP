import { MEtapa } from "../modelos/MEtapa.js";
export class CEtapa {

    modelo = new MEtapa();

    async obtenerEtapas() {
        return this.modelo.obtenerEtapas();
    }
    //Mas cositas en otro momento...
}