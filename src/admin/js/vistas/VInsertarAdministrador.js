// Vista de insertar_administrador.html
import { Controlador } from "../controlador.js";
import { iniciarComun, mostrarAviso, volverAlListado, validarPassword, iniciarVerPassword } from "./VComun.js";

const controlador = new Controlador();
const formulario = document.getElementById("form-insertar-administrador");
const numero = formulario.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario-nuevo");
const inputPassword = document.getElementById("password-nuevo");
const selectTipo = document.getElementById("tipo-nuevo"); // "a" admin o "s" superadmin
const botonConfirmar = formulario.querySelector(".boton-confirmar");

// pone el número que tendrá en el listado: los que ya hay + 1
async function ponerNumero() {
  try {
    const administradores = await controlador.obtenerAdministradores();
    numero.textContent = administradores.length + 1;
  } catch (error) {
    console.error("No se pudo contar los administradores:", error);
  }
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el formulario recargue la página

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value;
  if (!usuario || !password) {
    await mostrarAviso("Faltan datos", "Escribe el usuario y la contraseña.");
    return;
  }

  const errorPassword = validarPassword(password);
  if (errorPassword) {
    await mostrarAviso("Contraseña no válida", errorPassword);
    return;
  }

  botonConfirmar.disabled = true; // que no se pulse dos veces
  try {
    const respuesta = await controlador.insertarAdministrador(usuario, password, selectTipo.value);
    if (respuesta.ok) {
      volverAlListado();
      return;
    }
    await mostrarAviso("No se ha podido insertar", respuesta.mensaje);
  } catch (error) {
    console.error("No se pudo insertar el administrador:", error);
    await mostrarAviso("No se ha podido insertar", "Inténtalo más tarde.");
  } finally {
    botonConfirmar.disabled = false;
  }
});

iniciarComun();
iniciarVerPassword(inputPassword);
ponerNumero();
inputUsuario.focus();