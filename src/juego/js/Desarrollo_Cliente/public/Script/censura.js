
import AllProfanity from "https://esm.sh/allprofanity";


AllProfanity.loadLanguage("spanish");

// Buscamos en el documento HTML el elemento que tiene el ID "input-nombre-partida".
// Este elemento es el campo de texto donde el usuario escribe el nombre de la partida.
const inputNombre = document.getElementById("input-nombre-partida");

// Buscamos en el HTML el elemento que tiene el ID "nombre-usuario".
// Este elemento se utilizará para mostrar el nombre del usuario en la página siguiente.
const nombreUsuario = document.getElementById("nombre-usuario");


if (inputNombre) {


  inputNombre.dataset.censurado = "false";

  inputNombre.addEventListener("input", () => {

   
    const textoOriginal = inputNombre.value;

    // Pasamos el texto por la función clean() de AllProfanity.
    // Esta función detecta las palabras ofensivas y devuelve el texto censurado.
    const textoLimpio = AllProfanity.clean(textoOriginal);

    // Comparamos el texto original con el texto que ha devuelto el filtro.
    // Si son diferentes, significa que el filtro ha modificado alguna parte del texto.
    if (textoLimpio !== textoOriginal) {

      // Guardamos "true" en el atributo personalizado "censurado".
      // Esto indica que el usuario ha introducido alguna palabra que ha sido censurada.
      inputNombre.dataset.censurado = "true";

      // Sustituimos el contenido del campo de texto por la versión censurada.
      // De esta manera, el usuario no seguirá viendo la palabra ofensiva completa.
      inputNombre.value = textoLimpio;

    } else if (textoLimpio.trim() === "") {

      // trim() elimina los espacios en blanco que pueda haber al principio y al final.
      // Comprobamos si el campo está vacío o solamente contiene espacios.
      // Si es así, permitimos empezar de nuevo con otro nombre.
      // Para ello, restablecemos el indicador de censura a "false".
      inputNombre.dataset.censurado = "false";
    }
  });


  // Buscamos el enlace que permite pasar a la página "vida_generada.html".
  //
  // closest("section") busca el elemento <section> más cercano que contiene
  // el campo de texto, incluyendo el propio elemento si fuera una section.
  // querySelector() busca dentro de esa section un enlace (<a>)
  // cuyo atributo href contenga "vida_generada.html".
  const enlaceSiguiente = inputNombre.closest("section")?.querySelector('a[href*="vida_generada.html"]');


  // Añadimos un evento "click" al enlace.
  // Este evento se ejecuta cuando el usuario hace clic para pasar a la siguiente página.

  // evento contiene información sobre el clic que acaba de realizar el usuario.
  enlaceSiguiente?.addEventListener("click", (evento) => {

    // Comprobamos si el atributo "censurado" tiene el valor "true".
    // Esto significa que anteriormente se ha detectado y censurado alguna palabra.
    if (inputNombre.dataset.censurado === "true") {

      // preventDefault() cancela el comportamiento predeterminado del enlace.
      // Normalmente, al hacer clic, el navegador cambiaría de página.
      // Con esta instrucción impedimos que eso ocurra.
      evento.preventDefault();

      // Mostramos una ventana emergente con un mensaje de advertencia.
      // Informamos al usuario de que debe borrar el nombre y escribir otro.
      alert("El nombre contenía una palabra censurada. Borra el nombre y escribe otro para continuar.");

      // focus() devuelve el cursor al campo de texto.
      // Así el usuario puede corregir el nombre sin tener que hacer clic otra vez.
      inputNombre.focus();

      // return termina la ejecución de esta función.
      // Evita que se ejecuten las instrucciones siguientes.
      return;
    }


    // Si llegamos aquí, significa que el nombre no tiene ninguna censura registrada.
    // Creamos un objeto URL a partir de la dirección actual del enlace.
    // Esto nos permite modificar sus parámetros sin tener que construir la URL manualmente.
    const destino = new URL(enlaceSiguiente.href);

    // Añadimos un parámetro llamado "nombre" a la dirección URL.
    // searchParams.set() sirve para añadir o actualizar parámetros de una URL.
    // El primer argumento es el nombre del parámetro: "nombre".
    // El segundo argumento es el valor que queremos enviar:
    // inputNombre.value obtiene el texto escrito y trim() elimina los espacios
    // que pueda haber al principio y al final.
    // Por ejemplo, la URL podría quedar así:
    // vida_generada.html?nombre=Juan
    destino.searchParams.set("nombre", inputNombre.value.trim());

    // Actualizamos el atributo href del enlace con la nueva dirección.
    // De esta forma, cuando el navegador continúe la navegación,
    // enviará también el nombre del usuario a la siguiente página.
    enlaceSiguiente.href = destino.href;
  });
}


if (nombreUsuario) {

  // Obtenemos los parámetros que contiene la dirección URL actual.
  // window.location.search devuelve la parte de la URL que aparece después de "?".
  //
  // URLSearchParams permite consultar fácilmente los parámetros de una URL.
  //
  // get("nombre") busca el valor del parámetro llamado "nombre".
  // Si no existe, el operador || establece una cadena vacía ("").
  const nombre = new URLSearchParams(window.location.search).get("nombre") || "";

  // Insertamos el nombre obtenido en el elemento HTML.
  //
  // textContent introduce el contenido como texto plano, sin interpretar etiquetas HTML.
  // Esto es más seguro que utilizar innerHTML cuando mostramos información
  // que procede de lo que ha escrito el usuario.
  nombreUsuario.textContent = nombre;
}
