// Vista de index.html: inicio de sesión del administrador
import { Controlador } from "../controlador.js";
import { iniciarVerPassword, iniciarLetra } from "./VComun.js";

const controlador = new Controlador();
const formulario = document.getElementById("formulario-inicio-sesion");
const inputUsuario = document.getElementById("usuario");
const inputPassword = document.getElementById("password");
const boton = document.getElementById("boton-inicio-sesion");
const contenedorMensaje = document.getElementById("contenedor-mensaje-inicio-sesion");
const mensaje = document.getElementById("mensaje-inicio-sesion");

// muestra el error en el recuadro rojo del pie; con el texto vacío lo oculta
function mostrarMensaje(texto) {
  mensaje.textContent = texto;
  contenedorMensaje.hidden = texto === "";
}

// el botón "Cerrar Sesión" de todas las páginas trae aquí, así que al cargar esta página se cierra la sesión
// se guarda la promesa para esperarla antes de entrar; si no, el cierre podría borrar la sesión nueva
const cierreSesion = controlador.cerrarSesion().catch((error) => console.error("No se pudo cerrar la sesión:", error));

iniciarLetra();
iniciarVerPassword(inputPassword);

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el formulario recargue la página
  mostrarMensaje("");

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value;
  if (!usuario || !password) {
    mostrarMensaje("Escribe el usuario y la contraseña");
    return;
  }

  boton.disabled = true; // que no se pulse dos veces
  try {
    await cierreSesion;
    const respuesta = await controlador.iniciarSesion(usuario, password);
    if (respuesta.ok) {
      window.location.href = "./inicio.html";
      return;
    }
    mostrarMensaje(respuesta.mensaje);
    inputPassword.value = "";
    inputPassword.focus();
  } catch (error) {
    console.error("No se pudo iniciar sesión:", error);
    mostrarMensaje("No se ha podido iniciar sesión. Inténtalo más tarde.");
  } finally {
    boton.disabled = false;
  }
});