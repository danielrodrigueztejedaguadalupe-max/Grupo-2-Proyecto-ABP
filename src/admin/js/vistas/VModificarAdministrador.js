import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js";

const controlador = new Controlador();
const id = new URLSearchParams(window.location.search).get("id");
const numero = document.querySelector(".numero-administrador");
const usuario = document.getElementById("usuario");
const password = document.getElementById("password");
const boton = document.getElementById("boton-confirmar");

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

boton.addEventListener("click", async () => {
    boton.disabled = true;
    try {
        const respuesta = await controlador.editarUsuario({
            id: id,
            usuario: usuario.value,
            password: password.value
        });
        if (!respuesta.ok) throw new Error(respuesta.mensaje);
        window.location.href = "./listar_administradores.html";
    } catch (error) {
        console.error("No se pudo modificar el administrador:", error);
        await mostrarAviso("No se pudo modificar el administrador", error.message);
        boton.disabled = false;
    }
});

cargarAdministrador();
