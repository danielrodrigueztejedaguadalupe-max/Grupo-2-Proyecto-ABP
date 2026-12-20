// Vista de modificar_administrador.html; el id del administrador llega en la URL
import { Controlador } from "../controlador.js";
import { iniciarComun, mostrarAviso, volverAlListado, cargarAdministradorDeLaURL, validarPassword, iniciarVerPassword } from "./VComun.js";

const controlador = new Controlador();
const formulario = document.getElementById("form-modificar-administrador");
const numero = formulario.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario-modificar");
const inputPassword = document.getElementById("password-modificar");
const selectTipo = document.getElementById("tipo-modificar"); // "a" admin o "s" superadmin
const botonConfirmar = formulario.querySelector(".boton-confirmar");

let idAdministrador = null;

// rellena la fila con los datos que tiene ahora
async function cargarAdministrador() {
  botonConfirmar.disabled = true; // hasta tener los datos no se puede guardar
  try {
    const cargado = await cargarAdministradorDeLaURL("No se puede modificar");
    if (!cargado) return;

    idAdministrador = cargado.administrador.id;
    numero.textContent = cargado.numero;
    inputUsuario.value = cargado.administrador.usuario;
    selectTipo.value = cargado.administrador.tipo;
    if (cargado.esUnoMismo) { // nadie puede cambiar su propio tipo
      selectTipo.disabled = true;
      selectTipo.title = "No puedes cambiar tu propio tipo";
    }
    botonConfirmar.disabled = false;
    inputUsuario.focus();
  } catch (error) {
    console.error("No se pudo cargar el administrador:", error);
  }
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el formulario recargue la página

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value; // si está vacía se queda la que tenía
  if (!usuario) {
    await mostrarAviso("Faltan datos", "Escribe el usuario.");
    return;
  }

  const errorPassword = password ? validarPassword(password) : ""; // solo se valida si ha escrito una nueva
  if (errorPassword) {
    await mostrarAviso("Contraseña no válida", errorPassword);
    return;
  }

  botonConfirmar.disabled = true; // que no se pulse dos veces
  try {
    const respuesta = await controlador.modificarAdministrador(idAdministrador, usuario, password, selectTipo.value);
    if (respuesta.ok) {
      volverAlListado();
      return;
    }
    await mostrarAviso("No se ha podido modificar", respuesta.mensaje);
  } catch (error) {
    console.error("No se pudo modificar el administrador:", error);
    await mostrarAviso("No se ha podido modificar", "Inténtalo más tarde.");
  } finally {
    botonConfirmar.disabled = false;
  }
});

iniciarComun();
iniciarVerPassword(inputPassword);
cargarAdministrador();