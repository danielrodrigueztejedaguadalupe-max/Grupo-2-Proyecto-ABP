import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js";

const controlador = new Controlador();
const numero = document.querySelector(".numero-administrador");
const usuario = document.getElementById("usuario");
const password = document.getElementById("password");
const tipo = document.getElementById("tipo");
const boton = document.getElementById("boton-confirmar");

async function cargarNumero() {
    try {
        const usuarios = await controlador.obtenerUsuarios();
        numero.textContent = usuarios.length + 1;
    } catch (error) {
        console.error("No se pudieron cargar los administradores:", error);
        await mostrarAviso("No se pudieron cargar los administradores", error.message);
    }
}

boton.addEventListener("click", async () => {
    boton.disabled = true;
    try {
        const respuesta = await controlador.crearUsuario({
            usuario: usuario.value,
            password: password.value,
            tipo: tipo.value
        });
        if (!respuesta.ok) throw new Error(respuesta.mensaje);
        window.location.href = "./listar_administradores.html";
    } catch (error) {
        console.error("No se pudo crear el administrador:", error);
        await mostrarAviso("No se pudo crear el administrador", error.message);
        boton.disabled = false;
    }
});

cargarNumero();
