// funciones que comparten las vistas: avisos, confirmaciones, traducción, botón volver, arrastrar, renumerar, menú y administradores
import { Controlador } from "../controlador.js"; // importa la clase Controlador para poder pedir la traducción, la sesión y los administradores

const controlador = new Controlador(); // objeto Controlador, sirve para llamar a la API de traducción y pedir la sesión y los administradores

// prepara el menú, igual en todas las páginas: la pestaña "Administradores" está oculta en el HTML y solo se enseña al superadministrador
export async function iniciarComun() {
  iniciarLetra();

  let superadmin = false;
  try {
    superadmin = await controlador.esSuperadministrador();
  } catch (error) { // si falla se trata como administrador normal
    console.error("No se pudo comprobar el tipo de usuario:", error);
  }

  // las páginas de administradores llevan data-solo-superadmin en el body; quien no lo sea vuelve a inicio
  if (!superadmin && "soloSuperadmin" in document.body.dataset) {
    window.location.replace("./inicio.html"); // con replace el botón "atrás" no vuelve a esta página
    return;
  }

  const pestana = document.getElementById("pestana-administradores");
  if (superadmin) pestana.hidden = false;
  else pestana.remove();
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

// pone el tamaño de letra guardado y prepara el botón aA, que abre el diálogo para elegirlo
export function iniciarLetra() {
  const dialogo = document.querySelector('dialog[aria-labelledby="titulo-letra"]');

  document.querySelector(".btn-letra").addEventListener("click", () => {
    const tamano = controlador.obtenerTamanoLetra();
    dialogo.querySelector(`input[name="letra"][value="${tamano}"]`).checked = true; // marca el tamaño que ya está puesto
    dialogo.returnValue = "";
    dialogo.showModal();
  });

  dialogo.addEventListener("close", () => {
    if (dialogo.returnValue !== "aplicar") return; // con Cancelar o Escape no cambia nada
    cambiarLetra(dialogo.querySelector('input[name="letra"]:checked').value);
  });

  aplicarTamanoLetra(controlador.obtenerTamanoLetra());
}

// muestra u oculta la contraseña al pulsar el ojo
// input (el campo de la contraseña; en el HTML su botón va justo después)
export function iniciarVerPassword(input) {
  const boton = input.nextElementSibling;
  boton.addEventListener("click", () => {
    const visible = input.type === "text"; // con type "text" se ve lo escrito, con "password" salen puntos
    input.type = visible ? "password" : "text";
    boton.querySelector("use").setAttribute("href", `./icons/spline.svg#${visible ? "icon-eye" : "icon-eye-off"}`);
    boton.setAttribute("aria-label", visible ? "Mostrar contraseña" : "Ocultar contraseña");
  });
}

// vuelve al listado de administradores
export function volverAlListado() {
  window.location.href = "./listar_administradores.html";
}

// carga el administrador cuyo id llega en la URL (?idAdministrador=3), para modificarlo o borrarlo
// titulo (título del aviso si no existe); devuelve { administrador, numero, esUnoMismo } o null si no existe
export async function cargarAdministradorDeLaURL(titulo) {
  const id = Number(new URLSearchParams(window.location.search).get("idAdministrador"));
  const administradores = await controlador.obtenerAdministradores();
  const posicion = administradores.findIndex((administrador) => administrador.id === id);
  if (posicion === -1) { // no hay ninguno con ese id
    await mostrarAviso(titulo, "Ese administrador no existe.");
    volverAlListado();
    return null;
  }
  return {
    administrador: administradores[posicion],
    numero: posicion + 1, // el mismo número que tiene en el listado
    esUnoMismo: id === await controlador.idUsuarioSesion(), // true si es el usuario que ha entrado
  };
}

// comprueba la contraseña de un administrador; devuelve el mensaje del error o "" si es válida
// PHP vuelve a comprobar lo mismo en CUsuario, si se cambia algo aquí hay que cambiarlo también allí
export function validarPassword(password) {
  if (password.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  if (!/[a-z]/.test(password)) return "La contraseña debe tener al menos una letra minúscula.";
  if (!/[A-Z]/.test(password)) return "La contraseña debe tener al menos una letra mayúscula.";
  if (!/[0-9]/.test(password)) return "La contraseña debe tener al menos un número.";
  if (!/^[a-zA-Z0-9.,_!@#$%&*?-]+$/.test(password)) return "La contraseña solo puede tener letras sin tilde ni ñ, números y estos símbolos: . , _ - ! @ # $ % & * ?"; // ^ y $ obligan a que todos los caracteres sean de la lista
  return "";
}

// muestra un aviso con un diálogo (en lugar de alert) y espera a que el usuario pulse "Aceptar"
// titulo (el encabezado del diálogo), mensaje (el texto que se muestra)
export function mostrarAviso(titulo, mensaje) {
  return new Promise((resolver) => {
    const dialogo = document.createElement("dialog");
    dialogo.classList.add("dlg-borrar-etapa");
    dialogo.innerHTML = `
      <h2></h2>
      <p></p>
      <div class="acciones"><button type="button">Aceptar</button></div>
    `;
    dialogo.querySelector("h2").textContent = titulo;
    dialogo.querySelector("p").textContent = mensaje;
    dialogo.querySelector("button").addEventListener("click", () => dialogo.close());
    dialogo.addEventListener("close", () => {
      dialogo.remove();
      resolver(); // termina la Promesa y deja continuar a quien esperaba
    });
    document.body.append(dialogo);
    dialogo.showModal(); // lo muestra
  });
}

// abre un diálogo de confirmación y espera a que el usuario pulse un botón
// dialogo (el <dialog>), botonConfirmar y botonCancelar (sus dos botones); devuelve una Promesa: true si confirma, false si cancela
export function pedirConfirmacion(dialogo, botonConfirmar, botonCancelar) {
  return new Promise((resolver) => {
    const alConfirmar = () => { limpiar(); resolver(true); }; // se ejecuta al pulsar confirmar: limpia y devuelve true
    const alCancelar = () => { limpiar(); resolver(false); }; // se ejecuta al pulsar cancelar o Esc: limpia y devuelve false

    function limpiar() { // quita los listeners y cierra el diálogo
      botonConfirmar.removeEventListener("click", alConfirmar); // deja de escuchar el click en confirmar (si no, se acumularían)
      botonCancelar.removeEventListener("click", alCancelar); // deja de escuchar el click en cancelar
      dialogo.removeEventListener("cancel", alCancelar); // deja de escuchar la tecla Esc
      dialogo.close();
    }

    botonConfirmar.addEventListener("click", alConfirmar); // al hacer click en confirmar ejecuta alConfirmar
    botonCancelar.addEventListener("click", alCancelar); // al hacer click en cancelar ejecuta alCancelar
    dialogo.addEventListener("cancel", alCancelar); // al pulsar Esc ejecuta alCancelar

    dialogo.showModal();
  });
}

// antes de aplicar cambios: si el juego está en producción avisa de que se quitará de producción (los ids son los mismos en editar_etapas y modificar_etapa)
// devuelve true si se puede seguir guardando, false si el usuario cancela
export async function confirmarQuitarProduccion() {
  let produccion;
  try {
    produccion = await controlador.obtenerProduccion();
  } catch (error) {
    console.error("No se pudo comprobar si el juego está en producción:", error);
    return true; // se deja guardar igualmente: el servidor lo quita de producción al guardar
  }
  if (!produccion) return true; // fuera de producción no hace falta avisar
  return pedirConfirmacion(
    document.getElementById("dialogo-produccion"),
    document.getElementById("boton-confirmar-produccion"),
    document.getElementById("boton-cancelar-produccion")
  );
}

// activa el botón "Volver" con su diálogo de "cambios sin aplicar" (los ids son los mismos en editar_etapas y modificar_etapa)
// destino (la página a la que se vuelve si el usuario confirma)
export function iniciarVolver(destino) {
  const dialogo = document.getElementById("dialogo-volver");

  document.getElementById("boton-volver").addEventListener("click", () => {
    dialogo.showModal();  
  });

  document.getElementById("boton-cancelar-volver").addEventListener("click", () => {
    dialogo.close(); // cierra el diálogo y se queda en la página
  });

  document.getElementById("boton-confirmar-volver").addEventListener("click", () => {
    window.location.href = destino; // navega a la otra página, perdiendo los cambios
  });
}

// recorre los elementos de un contenedor y les pone "Etapa 1", "Etapa 2"... según su orden actual
// contenedor (donde están), selector (los elementos, ej ".etapa"), selectorNombre (el <p> con el título dentro de cada uno), texto (la palabra, ej "Etapa")
export function renumerar(contenedor, selector, selectorNombre, texto) {
  contenedor.querySelectorAll(selector).forEach((elemento, indice) => { // indice empieza en 0
    const nombre = elemento.querySelector(selectorNombre); // busca el título dentro de ese elemento
    if (nombre) nombre.textContent = `${texto} ${indice + 1}`; // si existe, cambia su texto (indice + 1 porque empieza en 0)
  });
}

const ZONA_SCROLL = 80; // píxeles desde el borde donde empieza a hacer scroll mientras se arrastra
const VELOCIDAD_SCROLL = 6; // píxeles que se mueve la lista en cada fotograma

// permite reordenar con el ratón los elementos de un contenedor (arrastrar y soltar), con scroll automático en los bordes
// contenedor (la lista con scroll), selector (los elementos que se arrastran, ej ".etapa"), alTerminar (función que se ejecuta al soltar, recibe el elemento arrastrado), agarre (la parte por la que se coge; si no se pasa, vale todo el elemento)
export function activarArrastre(contenedor, selector, alTerminar, agarre = selector) {
  let arrastrado = null; // elemento que se está arrastrando ahora (null = ninguno)
  let velocidadScroll = 0; // velocidad actual: negativa sube, positiva baja, 0 parado
  let scrollActivo = false; // indica si el bucle de scroll ya está funcionando (evita lanzarlo dos veces)

  // hace scroll continuo mientras velocidadScroll no sea 0
  function bucleScroll() {
    if (velocidadScroll === 0) { // si ya no hay que moverse
      scrollActivo = false; // marca que el bucle ha terminado
      return; // y sale (el bucle se corta)
    }
    contenedor.scrollTop += velocidadScroll; // scrollTop = cuánto ha bajado la lista; le suma/resta la velocidad
    requestAnimationFrame(bucleScroll); // pide al navegador volver a ejecutar esta función en el siguiente fotograma
  }

  // decide la velocidad del scroll según dónde esté el cursor (clientY = altura del cursor en la ventana)
  function actualizarScroll(clientY) {
    const rect = contenedor.getBoundingClientRect(); // posición y tamaño de la lista en pantalla (top, bottom)
    if (clientY < rect.top + ZONA_SCROLL) { // si el cursor está cerca del borde de arriba
      velocidadScroll = -VELOCIDAD_SCROLL; // velocidad negativa: sube
    } else if (clientY > rect.bottom - ZONA_SCROLL) { // si está cerca del borde de abajo
      velocidadScroll = VELOCIDAD_SCROLL; // velocidad positiva: baja
    } else { // si está en el centro
      velocidadScroll = 0; // no hay scroll
    }

    if (velocidadScroll !== 0 && !scrollActivo) { // si hay que moverse y el bucle no está funcionando
      scrollActivo = true; // marca que ya está funcionando
      requestAnimationFrame(bucleScroll); // y lo arranca
    }
  }

  // mousedown: al pulsar el ratón se coge el elemento
  contenedor.addEventListener("mousedown", (evento) => {
    if (evento.button !== 0 || evento.target.closest("input, button, select, label")) return; // solo con el botón izquierdo, y sin molestar a los campos y botones
    const parte = evento.target.closest(agarre);
    if (!parte) return; // si no se ha pulsado en la parte que se agarra, no hace nada

    evento.preventDefault(); // evita que se seleccione el texto al mover el ratón
    arrastrado = parte.closest(selector);
    arrastrado.classList.add("arrastrando"); // añade la clase CSS que cambia el color del elemento
    document.body.classList.add("agarrando"); // pone la mano cerrada en toda la página
  });

  // mousemove: va en document para seguir el ratón aunque se salga de la lista
  document.addEventListener("mousemove", (evento) => {
    if (!arrastrado) return; // si no hay nada arrastrándose, sale

    actualizarScroll(evento.clientY); // comprueba si hay que hacer scroll según la altura del cursor

    const destino = evento.target.closest?.(selector); // elemento sobre el que está el cursor (?. evita error si el ratón se sale de la ventana)
    if (!destino || destino === arrastrado) return; // si no hay elemento debajo o es el mismo que arrastro, sale

    const mitad = destino.getBoundingClientRect().top + destino.offsetHeight / 2; // calcula la altura del punto medio del elemento destino
    if (evento.clientY > mitad) { // si el cursor está en la mitad de abajo
      destino.after(arrastrado); // coloca el arrastrado justo después del destino
    } else { // si está en la mitad de arriba
      destino.before(arrastrado); // lo coloca justo antes
    }
  });

  // mouseup: al soltar el ratón termina el arrastre
  document.addEventListener("mouseup", () => {
    velocidadScroll = 0; // para el scroll automático
    if (!arrastrado) return; // si no había elemento arrastrado, sale

    arrastrado.classList.remove("arrastrando"); // quita la clase del color de arrastre
    document.body.classList.remove("agarrando");
    const elemento = arrastrado; // guarda el elemento antes de borrar la referencia
    arrastrado = null; // vuelve a "nada arrastrándose"
    alTerminar(elemento); // avisa a la vista de que ha terminado (renumerar, etc.)
  });
}

// traduce al inglés el texto en español de la fila donde está el botón pulsado
// boton (el botón de traducir que se ha pulsado)
async function traducirCampo(boton) {
  const elemento = boton.closest(".etapa, .pregunta, .respuesta"); // la etapa, pregunta o respuesta donde está el botón
  const bloque = elemento.querySelector(".campo-traducible"); // su campo traducible (en una pregunta es el primero, antes de las respuestas)
  
  if (!bloque) { // si la fila no tiene campo traducible, avisa por consola y sale
    console.warn("No se encontró .campo-traducible para este botón");
    return;
  }

  const texto = bloque.querySelector(".texto-es").value.trim(); // texto en español sin espacios al principio ni al final

  if (!texto) { // si el input en español está vacío, no hay nada que traducir
    await mostrarAviso("Falta el texto", "Escribe primero el texto en español para poder traducirlo."); // diálogo en lugar de alert
    return;
  }

  boton.disabled = true; // desactiva el botón mientras se traduce para que no se pulse dos veces
  try {
    bloque.querySelector(".texto-en").value = await controlador.traducirAlIngles(texto); // espera la traducción y la pone en el input en inglés
  } catch (error) { // si la API falla, avisa al usuario
    console.error("No se pudo traducir:", error);
    if (error.cupoAgotado) // la API se ha quedado sin caracteres: el input en inglés no se toca
      await mostrarAviso("Límite de traducción alcanzado", "Se ha agotado el límite diario de la API de traducción. Escribe el texto en inglés a mano o inténtalo más tarde."); // diálogo en lugar de alert
    else
      await mostrarAviso("No se pudo traducir", "No se ha podido traducir el texto. Inténtalo más tarde."); // diálogo en lugar de alert
  } finally {
    boton.disabled = false; // pase lo que pase, vuelve a activar el botón
  }
}

// un solo listener para todos los botones del contenedor (delegación de eventos), también los que se pintan después
// contenedor (el elemento que contiene los botones de traducir)
export function iniciarTraduccion(contenedor) {
  contenedor.addEventListener("click", (evento) => { // se ejecuta con cualquier click dentro del contenedor
    const boton = evento.target.closest(".boton-traducir"); // busca si lo pulsado es (o está dentro de) un botón de traducir
    if (boton) traducirCampo(boton); // si lo es, traduce el campo de esa fila
  });
}