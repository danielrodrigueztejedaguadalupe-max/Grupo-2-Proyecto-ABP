// Busca en el HTML los botones y las opciones de idioma del menú.
const btnEs = document.getElementById("btnEs");
const btnEn = document.getElementById("btnEn");
const liEs = document.getElementById("idioma-es");
const liEn = document.getElementById("idioma-en");

// Función que cambia los textos según el idioma elegido
function aplicarIdioma(idioma) {
  // 1. Traducir textos normales
  document.querySelectorAll("[data-es][data-en]").forEach((el) => {
    el.textContent = el.dataset[idioma];
  });

  // 2. Traducir placeholders de inputs
  document.querySelectorAll("[data-es-placeholder][data-en-placeholder]").forEach((el) => {
    el.placeholder = el.dataset[idioma + "Placeholder"];
  });

  // 3. Actualizar idioma del HTML
  document.documentElement.lang = idioma;

  // 4. Guardar preferencia
  localStorage.setItem("idioma", idioma);

  // 5. Actualizar estilo de los botones de idioma (si están en esta página)
  if (liEs && liEn) {
    liEs.classList.toggle("boton-deshabilitado", idioma !== "es");
    liEn.classList.toggle("boton-deshabilitado", idioma !== "en");
  }
}

// Eventos de los botones
btnEs?.addEventListener("click", () => aplicarIdioma("es"));
btnEn?.addEventListener("click", () => aplicarIdioma("en"));

// Al cargar la página, recupera el idioma guardado; si no hay, usa español.
const idiomaGuardado = localStorage.getItem("idioma") || "es";
aplicarIdioma(idiomaGuardado);