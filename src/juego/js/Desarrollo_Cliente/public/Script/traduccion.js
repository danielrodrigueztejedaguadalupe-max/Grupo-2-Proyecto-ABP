// Busca los botones de idioma y el botón que abre la navegación.
const btnEs = document.getElementById("btnEs");
const btnEn = document.getElementById("btnEn");
const liEs = document.getElementById("idioma-es");
const liEn = document.getElementById("idioma-en");
const btnMenu = document.getElementById("menuIdiomasBtn");
const nav = document.getElementById("nav-principal");

// Cambia los textos, placeholders y el idioma activo.
function aplicarIdioma(idioma) {
  document.querySelectorAll("[data-es][data-en]").forEach((elemento) => {
    elemento.textContent = elemento.dataset[idioma];
  });

  document.querySelectorAll("[data-es-placeholder][data-en-placeholder]").forEach((elemento) => {
    elemento.placeholder = elemento.dataset[idioma + "Placeholder"];
  });

  document.documentElement.lang = idioma;
  localStorage.setItem("idioma", idioma);

  // Resalta el idioma seleccionado si los botones existen en esta página.
  if (liEs && liEn) {
    liEs.classList.toggle("boton-deshabilitado", idioma !== "es");
    liEn.classList.toggle("boton-deshabilitado", idioma !== "en");
  }
}

// Cada botón aplica el idioma correspondiente.
btnEs?.addEventListener("click", () => aplicarIdioma("es"));
btnEn?.addEventListener("click", () => aplicarIdioma("en"));

// Al abrir o cerrar el menú, actualiza su visibilidad y el estado del icono.
btnMenu?.addEventListener("click", () => {
  if (!nav) return;

  const abierto = nav.hidden;
  nav.hidden = !abierto;
  btnMenu.setAttribute("aria-expanded", abierto);
  btnMenu.setAttribute("aria-label", abierto ? "Cerrar navegación" : "Abrir navegación");
});

// Recupera el idioma guardado; si todavía no hay uno, usa español.
const idiomaGuardado = localStorage.getItem("idioma") || "es";
aplicarIdioma(idiomaGuardado);
