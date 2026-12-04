// Busca en el HTML los botones y las opciones de idioma del menú.
const btnEs = document.getElementById("btnEs");
const btnEn = document.getElementById("btnEn");
const liEs = document.getElementById("idioma-es");
const liEn = document.getElementById("idioma-en");

// Traduce un texto del idioma de origen al idioma elegido usando MyMemory.
async function traducirTextoDinamico(texto, idiomaOrigen, idiomaDestino) {
  // Si el texto está vacío o ya está en el idioma pedido, se devuelve sin cambios.
  if (!texto || idiomaOrigen === idiomaDestino) return texto;

  // Define traducciones manuales para las etiquetas que la API traduce de forma erronea 
  // o que se podrían sustituiar ciertas palabras por otras
  if (idiomaDestino === "en") {
    const traduccionesFijas = {
      "o el dado decidió por ti?": "or did the dice decide for you?",
      "Nombre de la partida:": "Name of game:",
      "LANZAR EL DADO": "Roll the dice"
      
    };
    if (traduccionesFijas[texto]) return traduccionesFijas[texto];
  }

  // Prepara la dirección de la API con el texto y los idiomas codificados para una URL.
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${idiomaOrigen}|${idiomaDestino}`;
  // Pide la traducción al servicio y convierte su respuesta a un objeto JavaScript.
  const respuesta = await fetch(url);
  const datos = await respuesta.json();
  // replace busca y elimina las etiquetas <g> que a veces añade la API:
  // <\/?g busca una etiqueta de apertura (<g) o cierre (</g),
  // \b marca el final del nombre g, y [^>]* recoge sus atributos, como id="1".
  // La i permite mayúsculas y minúsculas; la g elimina todas las coincidencias.
  // Por ejemplo, '<g id="1">Roll the dice</g>' queda como 'Roll the dice'.
  // Finalmente, trim() quita espacios sobrantes al principio y al final.
  return datos.responseData.translatedText.replace(/<\/?g\b[^>]*>/gi, "").trim();
}

// Traduce todos los textos y placeholders marcados en la página al idioma elegido.
async function traducirPagina(idiomaDestino) {
  // Selecciona los elementos de texto que llevan el atributo data-traducir.
  const elementos = document.querySelectorAll("[data-traducir]");

  // Mientras se traducen los textos, va a hacer que el textContent sea un espacio en blanco
  //para que no se vaya cambiando poco a poco
  //y aparezcan espacios en blanco donde tendrían que ir los textos traducidos
  //y una vez se traduzca todo, se muestre ya toda la pagina traducida
  for (const elemento of elementos) {
    // Guarda el texto español original una sola vez para poder restaurarlo luego.
    if (!elemento.dataset.original) {
      elemento.dataset.original = elemento.textContent.trim();
    }
    elemento.textContent = "";
  }

  // Lanza todas las traducciones de textos en paralelo y espera a que terminen todas.
  const traduccionesTextos = await Promise.all(
    Array.from(elementos).map((elemento) =>
      traducirTextoDinamico(elemento.dataset.original, "es", idiomaDestino)
    )
  );

  // Una vez traducidas todas, las asigna de golpe a cada elemento.
  elementos.forEach((elemento, i) => {
    elemento.textContent = traduccionesTextos[i];
  });

  // Selecciona los campos cuyo texto de ejemplo (placeholder) también se traduce.
  const inputs = document.querySelectorAll("[data-traducir-placeholder]");

  // Lanza todas las traducciones de placeholders en paralelo y espera a que terminen todas.
  const traduccionesPlaceholders = await Promise.all(
    Array.from(inputs).map((input) => {
      // Conserva el placeholder original en español para poder recuperarlo.
      if (!input.dataset.originalPlaceholder) {
        input.dataset.originalPlaceholder = input.placeholder;
      }
      return traducirTextoDinamico(input.dataset.originalPlaceholder, "es", idiomaDestino);
    })
  );

  // Una vez traducidos todos, los asigna de golpe a cada input.
  inputs.forEach((input, i) => {
    input.placeholder = traduccionesPlaceholders[i];
  });

  // Actualiza el idioma declarado en el HTML y guarda la selección para otras páginas.
  document.documentElement.lang = idiomaDestino;
  localStorage.setItem("idioma", idiomaDestino);

  // Actualiza el estilo de los botones si están presentes en esta página.
  if (liEs && liEn) {
    liEs.classList.toggle("boton-deshabilitado", idiomaDestino !== "es");
    liEn.classList.toggle("boton-deshabilitado", idiomaDestino !== "en");
  }
}

// Al pulsar cada botón, traduce la página al idioma correspondiente.
btnEs?.addEventListener("click", () => traducirPagina("es"));
btnEn?.addEventListener("click", () => traducirPagina("en"));

// Al cargar la página, recupera el idioma guardado; si no hay uno, usa español.
const idiomaGuardado = localStorage.getItem("idioma") || "es";
// Inicia la página en inglés si esa era la elección anterior; en los demás casos, español.
traducirPagina(idiomaGuardado === "en" ? "en" : "es");