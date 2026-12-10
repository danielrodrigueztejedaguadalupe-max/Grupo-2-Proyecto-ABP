// Vista de vida_generada.html
import { Controlador } from "../controlador.js";
import { iniciarComun } from "./VComun.js";

// Frase de cada estado. La clave es el "codigo" de la tabla estados
const TEXTOS_ESTADOS = {
  // Categoría: origen_cultural
  desarrollado: { es: "Has nacido en un país desarrollado.", en: "You were born in a developed country." },
  en_desarrollo: { es: "Has nacido en un país en desarrollo.", en: "You were born in a developing country." },
  tercer_mundo: { es: "Has nacido en un país del tercer mundo.", en: "You were born in a third-world country." },
  // Categoría: idioma
  lo_domina: { es: "Dominas el idioma.", en: "You are fluent in the language." },
  lo_esta_aprendiendo: { es: "Estás aprendiendo el idioma.", en: "You are learning the language." },
  no_lo_domina: { es: "No dominas el idioma.", en: "You do not speak the language." },
  // Categoría: religion
  mayoritaria: { es: "Tu religión es mayoritaria.", en: "Your religion is a majority religion." },
  minoritaria: { es: "Tu religión es minoritaria.", en: "Your religion is a minority religion." },
  // Categoría: etnia
  sin_riesgo: { es: "No tienes riesgo de sufrir racismo por tu etnia.", en: "You are not at risk of experiencing racism because of your ethnicity." },
  con_riesgo: { es: "Tienes riesgo de sufrir racismo por tu etnia.", en: "You are at risk of experiencing racism because of your ethnicity." },
  // Categoría: sexo_genero
  sin_limitacion: { es: "No tienes limitación por tu género.", en: "Your gender does not limit you." },
  con_limitacion: { es: "Tu género te pone limitaciones.", en: "Your gender limits you." },
  // Categoría: situacion_administrativa
  regularizada: { es: "Tus papeles están en regla.", en: "Your documents are in order." },
  en_tramite: { es: "Tus papeles están en trámite.", en: "Your documents are being processed." },
  irregular: { es: "Estás en situación irregular.", en: "Your immigration status is irregular." },
};

const controlador = new Controlador();
const contenedorVida = document.getElementById("contenedor-texto-vida");

// ---------- Pintar ----------
function crearParrafo(texto) {
  const parrafo = document.createElement("p");
  parrafo.dataset.es = texto.es;
  parrafo.dataset.en = texto.en;
  parrafo.textContent = document.documentElement.lang === "en" ? texto.en : texto.es;
  return parrafo;
}

function mostrarVida(vida) {
  contenedorVida.replaceChildren(...vida.map((estado) =>
    crearParrafo(TEXTOS_ESTADOS[estado.codigo] ?? { es: estado.codigo, en: estado.codigo })
  ));
}

// Aviso en lugar de la vida; oculta el botón de comenzar y el camino
function mostrarAviso(texto) {
  contenedorVida.replaceChildren(crearParrafo(texto));
  const botonComenzar = document.querySelector("#section-descripcion button");
  if (botonComenzar) botonComenzar.hidden = true;
  const camino = document.getElementById("contenedor-imagen-camino");
  if (camino) camino.hidden = true;
}

// ---------- Menú y salir de la partida ----------
function enlazarMenu() {
  const nav = document.getElementById("nav-principal");
  const btnAbrir = document.getElementById("btn-abrir-menu");
  const btnCerrar = document.getElementById("btn-cerrar-menu");
  const dialogoSalida = document.getElementById("dlg-confirmar-salida");

  function alternarMenu() {
    const abrir = nav.hidden;
    nav.hidden = !abrir;
    btnAbrir.hidden = abrir;
  }

  btnAbrir.addEventListener("click", alternarMenu);
  btnCerrar.addEventListener("click", alternarMenu);

  document.getElementById("btn-terminar-partida").addEventListener("click", () => {
    dialogoSalida.returnValue = "";
    dialogoSalida.showModal();
  });

  dialogoSalida.addEventListener("close", () => {
    if (dialogoSalida.returnValue === "aceptar") window.location.href = "./index.html";
  });
}

// ---------- Arranque ----------
async function cargarVida() {
  try {
    const vida = await controlador.generarVida();

    if (vida === null) {
      mostrarAviso({
        es: "El juego no está disponible porque todavía no está en producción.",
        en: "The game is not in production yet. Please try again later.",
      });
      return;
    }

    mostrarVida(vida);
  } catch (error) {
    console.error("No se pudo generar la vida:", error);
    mostrarAviso({
      es: "No se ha podido generar tu vida. Inténtalo de nuevo más adelante.",
      en: "Your life could not be generated. Please try again later.",
    });
  }
}

iniciarComun();
enlazarMenu();
cargarVida();