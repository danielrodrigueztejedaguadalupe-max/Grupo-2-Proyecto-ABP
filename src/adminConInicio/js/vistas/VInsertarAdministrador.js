// Vista de insertar_administrador.html: formulario para crear un administrador en la tabla usuario_admin
import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js"; // diálogo de aviso (en lugar de alert)
import { volverAlListado } from "./VComunAdministradores.js";

const controlador = new Controlador();
const formulario = document.getElementById("form-insertar-administrador");
const numero = formulario.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario-nuevo");
const inputPassword = document.getElementById("password-nuevo");
const selectTipo = document.getElementById("tipo-nuevo"); // "a" admin normal o "s" superadmin
const botonConfirmar = formulario.querySelector(".boton-confirmar");

// el número de la izquierda es el que tendrá en el listado: los que ya hay + 1 (como en el mockup)
async function ponerNumero() {
  try {
    const administradores = await controlador.obtenerAdministradores();
    numero.textContent = administradores.length + 1;
  } catch (error) { // si falla, se deja sin número: no impide insertar
    console.error("No se pudo contar los administradores:", error);
  }
}

// el botón ✓ es de tipo submit: así también se inserta pulsando Enter en cualquier campo
formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el form recargue la página: el envío lo hacemos con fetch

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value; // la contraseña no se recorta: los espacios pueden ser parte de ella
  if (!usuario || !password) { // comprobación rápida en el navegador; PHP lo vuelve a comprobar
    await mostrarAviso("Faltan datos", "Escribe el usuario y la contraseña.");
    return;
  }

  botonConfirmar.disabled = true; // que no se pulse dos veces mientras PHP responde
  try {
    const respuesta = await controlador.insertarAdministrador(usuario, password, selectTipo.value); // el tipo elegido en el desplegable
    if (respuesta.ok) {
      volverAlListado(); // creado: vuelve al listado, donde ya sale
      return;
    }
    await mostrarAviso("No se ha podido insertar", respuesta.mensaje); // por ejemplo, usuario repetido
  } catch (error) { // fallo de red o del servidor
    console.error("No se pudo insertar el administrador:", error);
    await mostrarAviso("No se ha podido insertar", "Inténtalo más tarde.");
  } finally {
    botonConfirmar.disabled = false;
  }
});

ponerNumero();
inputUsuario.focus(); // se puede escribir nada más entrar
