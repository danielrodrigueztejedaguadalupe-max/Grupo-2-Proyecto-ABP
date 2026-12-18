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

// el CSS cambia el font-size del html según data-letra; el normal no lleva atributo
// tamano ("pequeño", "normal" o "grande")
function aplicarTamanoLetra(tamano) {
  if (tamano === "normal") document.documentElement.removeAttribute("data-letra");
  else document.documentElement.dataset.letra = tamano;
}

function cambiarLetra(tamano) {
  aplicarTamanoLetra(controlador.guardarTamanoLetra(tamano));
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

// si el juego no está en producción, esconde el contenido y muestra el cuadro de mantenimiento; el menú se queda
// solo la llaman las páginas de la partida: registro y saber más se pueden ver siempre
export async function comprobarJuego() {
  try {
    const juego = await controlador.comprobarJuego();
    if (juego.ok) return;
  } catch (error) { // si PHP falla se sigue, porque cada vista ya muestra su propio error
    console.error("No se pudo comprobar el juego:", error);
    return;
  }

  const contenido = document.querySelector("main");
  const pie = document.querySelector("footer");
  contenido.hidden = true; // se esconde y no se borra, porque la vista sigue usando sus elementos
  if (pie) pie.hidden = true;

  const main = document.createElement("main");
  main.classList.add("main-mantenimiento");
  main.innerHTML = `
    <section class="cuadro-mantenimiento">
      <div>
        <h1 data-es="Juego en mantenimiento" data-en="Game under maintenance"></h1>
        <p data-es="Por favor, vuelve más tarde..." data-en="Please come back later..."></p>
      </div>
      <svg class="icono"><use href="./icons/spline.svg#icon-wrench"></use></svg>
    </section>
  `;
  contenido.after(main);

  aplicarIdioma(controlador.obtenerIdioma());
}

// el main empieza con la clase "cargando" (invisible) para no enseñar el HTML a medias
// cada vista llama a esta función cuando ya tiene puesto lo que toca mostrar
export function mostrarPagina() {
  document.querySelector("main").classList.remove("cargando");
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

  // diálogo del tamaño de letra: funciona igual que el de las lentes
  const dialogoLetra = document.querySelector('dialog[aria-labelledby="titulo-letra"]');

  document.querySelectorAll(".btn-letra").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (!dialogoLetra) return;
      const tamano = controlador.obtenerTamanoLetra();
      const opcion = dialogoLetra.querySelector(`input[name="letra"][value="${tamano}"]`);
      if (opcion) opcion.checked = true; // marca el tamaño que ya está puesto
      dialogoLetra.returnValue = "";
      dialogoLetra.showModal();
    });
  });

  dialogoLetra?.addEventListener("close", () => {
    if (dialogoLetra.returnValue !== "aplicar") return;
    cambiarLetra(dialogoLetra.querySelector('input[name="letra"]:checked')?.value);
  });

  aplicarIdioma(controlador.obtenerIdioma());
  aplicarModoLente(controlador.obtenerModoLente());
  aplicarTamanoLetra(controlador.obtenerTamanoLetra());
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

/* Su función principal es para ser insertados en la base de datos, pero también pueden usarse para el registro */
export const CODIGO_CATEGORIAS_EXTENDIDO = {
  origen_cultural: { es: "Origen cultural: ", en: "Cultural origin: " },
  idioma: { es: "Idioma: ", en: "Language: " },
  religion: { es: "Religión: ", en: "Religion: " },
  etnia: { es: "Etnia: ", en: "Ethnicity: " },
  sexo_genero: { es: "Sexo: ", en: "Sex: " },
  situacion_administrativa: { es: "Situación administrativa: ", en: "Administrative status: " },
};

export const CODIGO_ESTADOS_EXTENDIDO = {
  desarrollado: { es: "Desarrollado", en: "Developed" },
  en_desarrollo: { es: "En desarrollo", en: "Developing" },
  tercer_mundo: { es: "Tercer mundo", en: "Third world" },
  lo_domina: { es: "Domina", en: "Fluent" },
  lo_esta_aprendiendo: { es: "Aprendiendo", en: "Learning" },
  no_lo_domina: { es: "No domina", en: "Does not speak" },
  mayoritaria: { es: "Mayoritaria", en: "Majority" },
  minoritaria: { es: "Minoría", en: "Minority" },
  sin_riesgo: { es: "Sin riesgo", en: "No risk" },
  con_riesgo: { es: "Arriesgado", en: "Risky" },
  sin_limitacion: { es: "Sin límites", en: "Limitless" },
  con_limitacion: { es: "Limitad@", en: "Limited" },
  regularizada: { es: "Regularizada", en: "All in order" },
  en_tramite: { es: "En trámite", en: "Documents being processed" },
  irregular: { es: "Irregular", en: "Irregular" },
};