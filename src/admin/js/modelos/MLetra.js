// MODELO (administración): tamaño de letra elegido. No toca el HTML.
const TAMANOS_LETRA = ["pequeño", "normal", "grande"];

export class MLetra {
    // se guarda en el navegador, así se mantiene al cambiar de página
    obtenerTamanoLetra() {
        const tamano = localStorage.getItem("tamano-letra");
        return TAMANOS_LETRA.includes(tamano) ? tamano : "normal";
    }

    guardarTamanoLetra(tamano) {
        const tamanoValido = TAMANOS_LETRA.includes(tamano) ? tamano : "normal";
        localStorage.setItem("tamano-letra", tamanoValido);
        return tamanoValido;
    }
}
