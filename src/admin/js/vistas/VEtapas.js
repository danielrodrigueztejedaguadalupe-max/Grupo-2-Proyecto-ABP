// Vista de listar_etapas.html
import { iniciarTraduccion } from "./VComun.js";
import { Controlador } from "../controlador.js";

iniciarTraduccion(document.getElementById("section-listar-etapas"));
const controladorEtapas = new Controlador();
const etapas = await controladorEtapas.obtenerEtapas();
const seccion = document.getElementById("section-listar-etapas");
let contadorEpico = 1;

etapas.forEach(etapa => {
    const item = $("<div>").addClass("etapa").attr("data-id-etapa", etapa.id);
    item.html(`
        <p class="nombre-etapa">Etapa ${contadorEpico}</p>
        <div class="campo-traducible">
            <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="${etapa.texto_es}"/>
            <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés" value="${etapa.texto_en}"/>
            <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
        </div>
        <a href="./modificar_etapa.html?idEtapa=${etapa.id}"><button class="boton-editar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
    `);
    $(seccion).append(item);
    contadorEpico++;
});