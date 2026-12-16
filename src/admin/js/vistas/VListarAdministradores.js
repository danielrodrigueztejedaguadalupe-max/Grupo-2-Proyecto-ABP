import { Controlador } from "../controlador.js";
import { mostrarAviso } from "./VComun.js";

const controlador = new Controlador();
const seccion = document.getElementById("section-listar-administradores");

async function listarAdministradores() {
    try {
        const usuarios = await controlador.obtenerUsuarios();
        let numero = 1;

        usuarios.forEach(usuario => {
            const item = document.createElement("div");
            item.classList.add("administrador");
            item.innerHTML = `
                <p class="numero-administrador">${numero}</p>
                <input type="text" aria-label="Usuario" readonly/>
                <a href="./modificar_administrador.html?id=${usuario.id}"><button type="button" aria-label="Editar administrador"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
            `;
            if (usuario.tipo === "a") {
                item.innerHTML += `
                    <a href="./borrar_administrador.html?id=${usuario.id}"><button type="button" aria-label="Borrar administrador"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button></a>
                `;
            }
            item.querySelector("input").value = usuario.usuario;
            seccion.append(item);
            numero++;
        });
    } catch (error) {
        console.error("No se pudieron cargar los administradores:", error);
        await mostrarAviso("No se pudieron cargar los administradores", error.message);
    }
}

listarAdministradores();
