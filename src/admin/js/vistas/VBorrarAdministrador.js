import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js";

const controlador = new Controlador();
const id = new URLSearchParams(window.location.search).get("id");
const numero = document.querySelector(".numero-administrador");
const usuario = document.getElementById("usuario");

async function cargarAdministrador() {
    try {
        const usuarios = await controlador.obtenerUsuarios();
        const posicion = usuarios.findIndex(administrador => administrador.id == id);
        if (posicion === -1) throw new Error("El usuario no existe");
        numero.textContent = posicion + 1;
        usuario.value = usuarios[posicion].usuario;
    } catch (error) {
        console.error("No se pudo cargar el administrador:", error);
        await mostrarAviso("No se pudo cargar el administrador", error.message);
    }
}

async function borrarAdministrador() {
    try {
        const respuesta = await controlador.borrarUsuario(id);
        if (!respuesta.ok) throw new Error(respuesta.mensaje);
        window.location.href = "./listar_administradores.html";
    } catch (error) {
        console.error("No se pudo borrar el administrador:", error);
        await mostrarAviso("No se pudo borrar el administrador", error.message);
    }
}

document.getElementById("boton-confirmar").addEventListener("click", borrarAdministrador);
document.getElementById("boton-borrar").addEventListener("click", borrarAdministrador);

cargarAdministrador();
