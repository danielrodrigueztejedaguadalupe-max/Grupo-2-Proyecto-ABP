// Lo que comparten las páginas: idioma y modo de daltonismo
import { Controlador } from "../controlador.js";

const controlador = new Controlador();

// Cambia los textos que llevan data-es / data-en
function aplicarIdioma(idioma) {
  document.querySelectorAll("[data-es][data-en]").forEach((elemento) => {
    elemento.textContent = elemento.dataset[idioma];
  });
  document.querySelectorAll("[data-es-placeholder][data-en-placeholder]").forEach((elemento) => {
    elemento.placeholder = elemento.dataset[`${idioma}Placeholder`];
  });
  document.documentElement.lang = idioma;
  document.getElementById("idioma-es")?.classList.toggle("boton-deshabilitado", idioma !== "es");
  document.getElementById("idioma-en")?.classList.toggle("boton-deshabilitado", idioma !== "en");
}

// El CSS usa data-lente para cambiar los colores
function aplicarModoLente(modo) {
  if (modo === "original") document.documentElement.removeAttribute("data-lente");
  else document.documentElement.dataset.lente = modo;
}

function cambiarIdioma(idioma) {
  controlador.guardarIdioma(idioma);
  aplicarIdioma(idioma);
}

export function iniciarComun() {
  const dialogo = document.querySelector('dialog[aria-labelledby="titulo-lente"]');

  document.getElementById("btnEs")?.addEventListener("click", () => cambiarIdioma("es"));
  document.getElementById("btnEn")?.addEventListener("click", () => cambiarIdioma("en"));

  document.querySelectorAll(".btn-lente").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (!dialogo) return;
      const modo = controlador.obtenerModoLente();
      const opcion = dialogo.querySelector(`input[name="lente"][value="${modo}"]`);
      if (opcion) opcion.checked = true;
      dialogo.returnValue = ""; // para que Escape no repita el "aplicar" anterior
      dialogo.showModal();
    });
  });

  dialogo?.addEventListener("close", () => {
    if (dialogo.returnValue !== "aplicar") return;
    const elegido = dialogo.querySelector('input[name="lente"]:checked')?.value;
    aplicarModoLente(controlador.guardarModoLente(elegido));
  });

  aplicarIdioma(controlador.obtenerIdioma());
  aplicarModoLente(controlador.obtenerModoLente());
}