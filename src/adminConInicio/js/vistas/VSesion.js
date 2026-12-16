// Vista de index.html: formulario de inicio de sesión del administrador
import { Controlador } from "../controlador.js";

const controlador = new Controlador();
const formulario = document.getElementById("form-inicio-sesion");
const inputUsuario = document.getElementById("usuario");
const inputPassword = document.getElementById("password");
const boton = document.getElementById("boton-inicio-sesion");
const contenedorMensaje = document.getElementById("contenedor-mensaje-inicio-sesion");
const mensaje = document.getElementById("mensaje-inicio-sesion");

// muestra el texto en el recuadro rojo del pie (texto vacío = lo oculta)
function mostrarMensaje(texto) {
  mensaje.textContent = texto; // textContent y no innerHTML: el texto se pinta tal cual, sin interpretar HTML
  contenedorMensaje.hidden = texto === "";
}

// los botones "Cerrar Sesión" de todas las páginas llevan a index.html,
// así que al entrar aquí se cierra la sesión que hubiera abierta en el servidor
// se guarda la promesa para esperarla antes de iniciar sesión (si no, el cierre podría llegar después y borrar la sesión nueva)
const cierreSesion = controlador.cerrarSesion().catch((error) => console.error("No se pudo cerrar la sesión:", error));

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que el form recargue la página: el envío lo hacemos con fetch
  mostrarMensaje(""); // quita el error del intento anterior

  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value;
  if (!usuario || !password) { // comprobación rápida en el navegador; PHP lo vuelve a comprobar
    mostrarMensaje("Escribe el usuario y la contraseña");
    return;
  }

  boton.disabled = true; // que no se pulse dos veces mientras PHP responde
  try {
    await cierreSesion; // espera a que haya terminado el cierre de la sesión anterior
    const respuesta = await controlador.iniciarSesion(usuario, password); // PHP lo comprueba contra la tabla usuario_admin
    if (respuesta.ok) {
      window.location.href = "./inicio.html"; // datos correctos: pasa al panel de administración
      return;
    }
    mostrarMensaje(respuesta.mensaje); // datos incorrectos: muestra el motivo que envía PHP
    inputPassword.value = ""; // borra la contraseña para volver a escribirla
    inputPassword.focus();
  } catch (error) { // fallo de red o del servidor
    console.error("No se pudo iniciar sesión:", error);
    mostrarMensaje("No se ha podido iniciar sesión. Inténtalo más tarde.");
  } finally {
    boton.disabled = false;
  }
});
