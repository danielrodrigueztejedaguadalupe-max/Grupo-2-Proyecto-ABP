// Vista de modificar_administrador.html: carga el administrador que llega en la URL
// (?idAdministrador=ID, desde el botón lápiz del listado), deja cambiar su usuario y su contraseña
// y lo guarda en la tabla usuario_admin con CUsuario editarUsuario.
import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js"; // diálogo de aviso (en lugar de alert)
import { volverAlListado, cargarAdministradorDeLaURL } from "./VComunAdministradores.js"; // lo común con borrar

const controlador = new Controlador();
const formulario = document.getElementById("form-modificar-administrador");
const numero = formulario.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario-modificar");
const inputPassword = document.getElementById("password-modificar");
const selectTipo = document.getElementById("tipo-modificar"); // "a" admin normal o "s" superadmin
const botonConfirmar = formulario.querySelector(".boton-confirmar");

let idAdministrador = null; // id del administrador a modificar (lo pone cargarAdministrador)

// rellena la fila con los datos actuales: número (su posición en el listado), usuario y tipo
async function cargarAdministrador() {
  botonConfirmar.disabled = true; // hasta tener los datos no se puede guardar
  try {
    const cargado = await cargarAdministradorDeLaURL(controlador, "No se puede modificar");
    if (!cargado) return; // no existe: ya ha avisado y ha vuelto al listado
    // saca los tres datos que devuelve cargarAdministradorDeLaURL (numero se renombra a posicion,
    // porque "numero" ya es el <p> de la fila)
    const { administrador, numero: posicion, esUnoMismo } = cargado;
    idAdministrador = administrador.id; // se guarda para usarlo al pulsar ✓
    numero.textContent = posicion; // el mismo número que tenía en el listado
    inputUsuario.value = administrador.usuario; // .value y no innerHTML: el nombre se pinta tal cual
    selectTipo.value = administrador.tipo; // deja elegido su tipo actual ('a' o 's')
    // tu propio tipo no se puede cambiar (en admin, sin inicio de sesión, esUnoMismo siempre es false)
    if (esUnoMismo) {
      selectTipo.disabled = true;
      selectTipo.title = "No puedes cambiar tu propio tipo";
    }
    botonConfirmar.disabled = false;
    inputUsuario.focus(); // se puede escribir nada más entrar
  } catch (error) { // fallo de red o del servidor (si no hay sesión, peticion.js ya ha llevado al login)
    console.error("No se pudo cargar el administrador:", error);
  }
}

// el botón ✓ es de tipo submit: así también se guarda pulsando Enter en cualquier campo
formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el form recargue la página: el envío lo hacemos con fetch

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value; // vacía = no se cambia; no se recorta: los espacios pueden ser parte de ella
  if (!usuario) { // comprobación rápida en el navegador; PHP lo vuelve a comprobar
    await mostrarAviso("Faltan datos", "Escribe el usuario.");
    return;
  }

  botonConfirmar.disabled = true; // que no se pulse dos veces mientras PHP responde
  try {
    const respuesta = await controlador.modificarAdministrador(idAdministrador, usuario, password, selectTipo.value);
    if (respuesta.ok) {
      volverAlListado(); // guardado: vuelve al listado, donde ya sale con el nombre nuevo
      return;
    }
    await mostrarAviso("No se ha podido modificar", respuesta.mensaje); // por ejemplo, usuario repetido
  } catch (error) { // fallo de red o del servidor
    console.error("No se pudo modificar el administrador:", error);
    await mostrarAviso("No se ha podido modificar", "Inténtalo más tarde.");
  }
  botonConfirmar.disabled = false;
});

cargarAdministrador();
