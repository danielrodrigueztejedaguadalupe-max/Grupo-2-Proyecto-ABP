import { Controlador } from "../controlador.js";

const controlador = new Controlador();

// cambia todos los textos que tienen data-es y data-en
// idioma ("es" o "en")
export function aplicarIdioma(idioma) {
  document.querySelectorAll("[data-es][data-en]").forEach((elemento) => {
    elemento.textContent = elemento.dataset[idioma];
  });
  document.querySelectorAll("[data-es-placeholder][data-en-placeholder]").forEach((elemento) => {
    elemento.placeholder = elemento.dataset[`${idioma}Placeholder`];
  });
  document.documentElement.lang = idioma;
  document.getElementById("idioma-es")?.classList.toggle("boton-deshabilitado", idioma !== "es");
  document.getElementById("idioma-en")?.classList.toggle("boton-deshabilitado", idioma !== "en");
  document.dispatchEvent(new CustomEvent("idioma-cambiado", { detail: { idioma } })); // avisa a las vistas que pintan textos por su cuenta para que los vuelvan a pintar
}

// el CSS cambia los colores según data-lente; el original no lleva atributo
function aplicarModoLente(modo) {
  if (modo === "original") document.documentElement.removeAttribute("data-lente");
  else document.documentElement.dataset.lente = modo;
}

function cambiarIdioma(idioma) {
  controlador.guardarIdioma(idioma);
  aplicarIdioma(idioma);
}

// menú desplegable y diálogo de salida (solo existen en las páginas de la partida)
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
      dialogoSalida.returnValue = ""; // borra la respuesta anterior, porque con Escape se quedaría guardada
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

// si el juego no está en producción, cambia toda la página por un aviso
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

export function iniciarComun() {
  comprobarJuego(); // no se espera la respuesta, la página se sigue cargando
  const dialogo = document.querySelector('dialog[aria-labelledby="titulo-lente"]');

  document.getElementById("btnEs")?.addEventListener("click", () => cambiarIdioma("es"));
  document.getElementById("btnEn")?.addEventListener("click", () => cambiarIdioma("en"));

  document.querySelectorAll(".btn-lente").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (!dialogo) return;
      const modo = controlador.obtenerModoLente();
      const opcion = dialogo.querySelector(`input[name="lente"][value="${modo}"]`);
      if (opcion) opcion.checked = true; // marca el modo que ya está puesto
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

// texto de cada estado de la vida; la clave es el codigo de la tabla estados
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

// textos de la vida que se guardan en la tabla partidas, en el mismo orden que esta lista
// formato "Categoría: estado"; VRegistroPartidas.js los separa por ": "
export const TEXTOS_VIDA = {
  desarrollado: { es: "Origen cultural: Desarrollado", en: "Cultural background: Developed" },
  en_desarrollo: { es: "Origen cultural: En desarrollo", en: "Cultural background: In development" },
  tercer_mundo: { es: "Origen cultural: Tercer mundo", en: "Cultural background: Third world" },
  lo_domina: { es: "Idioma: Lo domina", en: "Language: Fluent" },
  lo_esta_aprendiendo: { es: "Idioma: Lo está aprendiendo", en: "Language: Currently being learned" },
  no_lo_domina: { es: "Idioma: No lo domina", en: "Language: Not fluent" },
  regularizada: { es: "Situación administrativa: Regularizada", en: "Administrative status: Regularized" },
  en_tramite: { es: "Situación administrativa: En trámite", en: "Administrative status: In process" },
  irregular: { es: "Situación administrativa: Irregular", en: "Administrative status: Irregular" },
  sin_riesgo: { es: "Etnia: Sin riesgo", en: "Ethnicity: Not at risk" },
  con_riesgo: { es: "Etnia: Con riesgo", en: "Ethnicity: At risk" },
  sin_limitacion: { es: "Sexo: Sin limitación", en: "Gender: No restrictions" },
  con_limitacion: { es: "Sexo: Con limitación", en: "Gender: With restrictions" },
  mayoritaria: { es: "Religión: Mayoritaria", en: "Religion: Majority group" },
  minoritaria: { es: "Religión: Minoritaria", en: "Religion: Minority group" },
};
