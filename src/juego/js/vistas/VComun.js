import { Controlador } from "../controlador.js";

const controlador = new Controlador();

/* Aplicar idioma a todo el documento */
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
  document.dispatchEvent(new CustomEvent("idioma-cambiado", { detail: { idioma } }));
}

/* Aplicar modo de lente al documento */
function aplicarModoLente(modo) {
  if (modo === "original") document.documentElement.removeAttribute("data-lente");
  else document.documentElement.dataset.lente = modo;
}

/* Cambiar idioma y guardarlo */
function cambiarIdioma(idioma) {
  controlador.guardarIdioma(idioma);
  aplicarIdioma(idioma);
}

/* Menú desplegable y diálogo de salida */
function enlazarMenu() {
  const nav = document.getElementById("nav-principal");
  const btnAbrir = document.getElementById("btn-abrir-menu");
  const btnCerrar = document.getElementById("btn-cerrar-menu");
  const dialogoSalida = document.getElementById("dlg-confirmar-salida");

  if (!nav || !btnAbrir || !btnCerrar) return;

  function alternarMenu() {
    const abrir = nav.hidden;
    nav.hidden = !abrir;
    btnAbrir.hidden = abrir;
  }

  btnAbrir.addEventListener("click", alternarMenu);
  btnCerrar.addEventListener("click", alternarMenu);

  if (dialogoSalida) {
    document.getElementById("btn-terminar-partida")?.addEventListener("click", () => {
      dialogoSalida.returnValue = "";
      dialogoSalida.showModal();
    });

    dialogoSalida.addEventListener("close", () => {
      if (dialogoSalida.returnValue === "aceptar"){
          window.location.href = "./index.html";
          controlador.limpiarInfoPartidaYEstadistica();
      }
    });
  }
}

async function comprobarJuego() {
  const juego = await controlador.comprobarJuego();
  if (juego.ok) return;

  const titulo = document.createElement("h1");
  titulo.dataset.es = "El juego no está disponible";
  titulo.dataset.en = "The game is not available";

  const parrafo = document.createElement("p");
  parrafo.dataset.es = "El juego todavía no está en producción o está en mantenimiento. Vuelve a intentarlo más tarde.";
  parrafo.dataset.en = "The game is not in production yet or is under maintenance. Please try again later.";

  const main = document.createElement("main");
  main.append(titulo, parrafo);
  document.body.replaceChildren(main);

  aplicarIdioma(controlador.obtenerIdioma());
}

/* Inicializar todo lo común */
export function iniciarComun() {
  comprobarJuego();
  const dialogo = document.querySelector('dialog[aria-labelledby="titulo-lente"]');

  document.getElementById("btnEs")?.addEventListener("click", () => cambiarIdioma("es"));
  document.getElementById("btnEn")?.addEventListener("click", () => cambiarIdioma("en"));

  document.querySelectorAll(".btn-lente").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (!dialogo) return;
      const modo = controlador.obtenerModoLente();
      const opcion = dialogo.querySelector(`input[name="lente"][value="${modo}"]`);
      if (opcion) opcion.checked = true;
      dialogo.returnValue = "";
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
  enlazarMenu();
}

/* Textos de los estados de la vida */
export const TEXTOS_ESTADOS = {
  desarrollado: { es: "Has nacido en un país desarrollado.", en: "You were born in a developed country." },
  en_desarrollo: { es: "Has nacido en un país en desarrollo.", en: "You were born in a developing country." },
  tercer_mundo: { es: "Has nacido en un país del tercer mundo.", en: "You were born in a third-world country." },
  lo_domina: { es: "Dominas el idioma.", en: "You are fluent in the language." },
  lo_esta_aprendiendo: { es: "Estás aprendiendo el idioma.", en: "You are learning the language." },
  no_lo_domina: { es: "No dominas el idioma.", en: "You do not speak the language." },
  mayoritaria: { es: "Tu religión es mayoritaria.", en: "Your religion is a majority religion." },
  minoritaria: { es: "Tu religión es minoritaria.", en: "Your religion is a minority religion." },
  sin_riesgo: { es: "No tienes riesgo de sufrir racismo por tu etnia.", en: "You are not at risk of experiencing racism because of your ethnicity." },
  con_riesgo: { es: "Tienes riesgo de sufrir racismo por tu etnia.", en: "You are at risk of experiencing racism because of your ethnicity." },
  sin_limitacion: { es: "No tienes limitación por tu género.", en: "Your gender does not limit you." },
  con_limitacion: { es: "Tu género te pone limitaciones.", en: "Your gender limits you." },
  regularizada: { es: "Tus papeles están en regla.", en: "Your documents are in order." },
  en_tramite: { es: "Tus papeles están en trámite.", en: "Your documents are being processed." },
  irregular: { es: "Estás en situación irregular.", en: "Your immigration status is irregular." },
};