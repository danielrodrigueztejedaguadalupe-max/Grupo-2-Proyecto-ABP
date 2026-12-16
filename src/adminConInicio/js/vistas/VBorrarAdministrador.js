// Vista de borrar_administradores.html: enseña el administrador que llega en la URL
// (?idAdministrador=ID, desde el botón papelera del listado) y lo borra de la tabla usuario_admin.
import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js"; // diálogo de aviso (en lugar de alert)
import { volverAlListado, cargarAdministradorDeLaURL } from "./VComunAdministradores.js"; // lo común con modificar

const controlador = new Controlador();
const numero = document.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario");
// ✓ es el que borra; la ✗ es un enlace al listado en el HTML, así que no necesita código
const botonConfirmar = document.getElementById("boton-confirmar");

let idAdministrador = null; // id del administrador a borrar (lo pone cargarAdministrador)

// activa o desactiva el ✓ (la ✗ siempre se puede pulsar para volver)
function activarBotones(activos) {
  botonConfirmar.disabled = !activos;
}

// pinta el administrador en la fila: número (su posición en el listado) y nombre
async function cargarAdministrador() {
  activarBotones(false); // hasta saber a quién se borra, no se puede pulsar
  try {
    const cargado = await cargarAdministradorDeLaURL(controlador, "No se puede borrar");
    if (!cargado) return; // no existe: ya ha avisado y ha vuelto al listado
    // saca los tres datos que devuelve cargarAdministradorDeLaURL (numero se renombra a posicion,
    // porque "numero" ya es el <p> de la fila)
    const { administrador, numero: posicion, esUnoMismo } = cargado;
    idAdministrador = administrador.id; // se guarda para usarlo al pulsar ✓
    numero.textContent = posicion; // el mismo número que tenía en el listado
    inputUsuario.value = administrador.usuario; // .value y no innerHTML: el nombre se pinta tal cual
    botonConfirmar.setAttribute("aria-label", `Confirmar borrado de ${administrador.usuario}`);

    // se puede borrar a cualquiera (también superadministradores) menos a uno mismo;
    // en admin, sin inicio de sesión, esUnoMismo siempre es false y se puede borrar a todos
    if (esUnoMismo) {
      await mostrarAviso("No se puede borrar", "No te puedes borrar a ti mismo.");
      volverAlListado();
      return;
    }
    activarBotones(true);
  } catch (error) { // fallo de red o del servidor (si no hay sesión, peticion.js ya ha llevado al login)
    console.error("No se pudo cargar el administrador:", error);
  }
}

// borra el administrador en PHP y, si va bien, vuelve al listado (donde ya no sale)
async function borrar() {
  activarBotones(false); // que no se pulse dos veces mientras PHP responde
  try {
    const respuesta = await controlador.borrarAdministrador(idAdministrador);
    if (respuesta.ok) {
      volverAlListado();
      return;
    }
    await mostrarAviso("No se ha podido borrar", respuesta.mensaje); // por ejemplo, ya lo había borrado otro
  } catch (error) { // fallo de red o del servidor
    console.error("No se pudo borrar el administrador:", error);
    await mostrarAviso("No se ha podido borrar", "Inténtalo más tarde.");
  }
  activarBotones(true);
}

botonConfirmar.addEventListener("click", borrar);
cargarAdministrador();
