// Vista de listar_administradores.html: pinta la lista de administradores de la BD (tabla usuario_admin)
import { Controlador } from "../controlador.js";

const controlador = new Controlador(); // objeto Controlador, sirve para pedir los administradores a la BD
const seccion = document.getElementById("lista-administradores"); // el <section> donde se pintan las filas
const filaAnadir = document.getElementById("fila-anadir-administrador"); // el botón +, que tiene que quedar siempre al final

// crea la fila de un administrador y la devuelve (no la añade a la página)
// administrador ({ id, usuario, tipo }), posicion (el número que se muestra a la izquierda),
// idSesion (id del usuario que ha entrado, o null en admin, que no tiene inicio de sesión)
function crearAdministradorHTML(administrador, posicion, idSesion) {
    const item = document.createElement("div");
    item.classList.add("administrador");
    item.setAttribute("data-id-administrador", administrador.id); // guarda el id en el div para localizarlo luego (editar/borrar)
    item.innerHTML = `
        <p class="numero-administrador"></p>
        <input type="text" class="usuario-administrador" aria-label="Usuario" readonly/>
        <p class="tipo-administrador"></p>
        <a href="./modificar_administrador.html?idAdministrador=${administrador.id}"><button class="boton-editar-administrador" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
        <a href="./borrar_administradores.html?idAdministrador=${administrador.id}"><button class="boton-borrar-administrador" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button></a>
    `;
    // los textos se ponen por textContent/.value y no dentro del HTML de arriba:
    // así un nombre de usuario con símbolos (<, ", ...) no rompe la página
    item.querySelector(".numero-administrador").textContent = posicion;
    item.querySelector(".usuario-administrador").value = administrador.usuario;
    item.querySelector(".tipo-administrador").textContent = administrador.tipo === "s" ? "Superadmin" : "Admin"; // 's' superadministrador, 'a' administrador
    // aria-label con el nombre, para que un lector de pantalla diga a quién edita o borra cada botón
    item.querySelector(".boton-editar-administrador").setAttribute("aria-label", `Editar ${administrador.usuario}`);
    item.querySelector(".boton-borrar-administrador").setAttribute("aria-label", `Borrar ${administrador.usuario}`);
    if (administrador.id === idSesion) { // nadie se puede borrar a sí mismo (PHP, CUsuario borrarUsuario, tampoco lo deja):
        const botonBorrar = item.querySelector(".boton-borrar-administrador"); // en su propia fila no se deja pulsar borrar
        botonBorrar.disabled = true;
        botonBorrar.title = "No te puedes borrar a ti mismo";
        botonBorrar.closest("a").replaceWith(botonBorrar); // fuera del enlace, si no el clic seguiría llevando a la página
    }
    return item;
}

// pide los administradores a la BD y los pinta, uno por fila
async function listarAdministradores() {
    try {
        const administradores = await controlador.obtenerAdministradores(); // array [{ id, usuario, tipo }, ...] (de CUsuario datosUsuarios)
        const idSesion = await controlador.idUsuarioSesion(); // quién ha entrado (null en admin, sin inicio de sesión)
        administradores.forEach((administrador, indice) => {
            seccion.insertBefore(crearAdministradorHTML(administrador, indice + 1, idSesion), filaAnadir); // antes del +, así el + queda al final
        });
    } catch (error) { // fallo de red o del servidor (si no hay sesión, peticion.js ya ha llevado al login)
        console.error("No se pudieron cargar los administradores:", error);
    }
}

listarAdministradores();
