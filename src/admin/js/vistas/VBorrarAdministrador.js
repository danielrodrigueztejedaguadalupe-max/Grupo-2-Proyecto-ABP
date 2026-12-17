// Vista de borrar_administradores.html; el id del administrador llega en la URL
import { Controlador } from "../controlador.js";
import { iniciarComun, mostrarAviso, volverAlListado, cargarAdministradorDeLaURL } from "./VComun.js";

const controlador = new Controlador();
const numero = document.querySelector(".numero-administrador");
const inputUsuario = document.getElementById("usuario");
const botonConfirmar = document.getElementById("boton-confirmar");

let idAdministrador = null;

async function cargarAdministrador() {
  botonConfirmar.disabled = true; // hasta saber a quién se borra no se puede pulsar
  try {
    const cargado = await cargarAdministradorDeLaURL("No se puede borrar");
    if (!cargado) return;

    idAdministrador = cargado.administrador.id;
    numero.textContent = cargado.numero;
    inputUsuario.value = cargado.administrador.usuario;
    if (cargado.esUnoMismo) {
      await mostrarAviso("No se puede borrar", "No te puedes borrar a ti mismo.");
      volverAlListado();
      return;
    }
    botonConfirmar.disabled = false;
  } catch (error) {
    console.error("No se pudo cargar el administrador:", error);
  }
}

async function borrar() {
  botonConfirmar.disabled = true; // que no se pulse dos veces
  try {
    const respuesta = await controlador.borrarAdministrador(idAdministrador);
    if (respuesta.ok) {
      volverAlListado();
      return;
    }
    await mostrarAviso("No se ha podido borrar", respuesta.mensaje);
  } catch (error) {
    console.error("No se pudo borrar el administrador:", error);
    await mostrarAviso("No se ha podido borrar", "Inténtalo más tarde.");
  } finally {
    botonConfirmar.disabled = false;
  }
}

botonConfirmar.addEventListener("click", borrar);

iniciarComun();
cargarAdministrador();
