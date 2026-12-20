// Vista de listar_administradores.html
import { Controlador } from "../controlador.js";
import { iniciarComun } from "./VComun.js";

const controlador = new Controlador();
const seccion = document.getElementById("lista-administradores");
const filaAnadir = document.getElementById("fila-anadir-administrador"); // la fila del botón "+", siempre queda al final

// crea la fila de un administrador y la devuelve (no la añade a la página)
// administrador ({ id, usuario, tipo }), posicion (el número que se muestra), idSesion (id del usuario que ha entrado)
function crearAdministradorHTML(administrador, posicion, idSesion) {
  const item = document.createElement("div");
  item.classList.add("administrador");
  item.innerHTML = `
    <p class="numero-administrador">${posicion}</p>
    <input type="text" class="usuario-administrador" aria-label="Usuario" readonly/>
    <p class="tipo-administrador">${administrador.tipo === "s" ? "Superadmin" : "Admin"}</p>
    <a href="./modificar_administrador.html?idAdministrador=${administrador.id}"><button class="boton-editar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
    <a href="./borrar_administradores.html?idAdministrador=${administrador.id}"><button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button></a>
  `;
  item.querySelector(".usuario-administrador").value = administrador.usuario; // con value y no dentro del HTML, porque el nombre puede llevar símbolos

  const botonEditar = item.querySelector(".boton-editar");
  const botonBorrar = item.querySelector(".boton-eliminar");
  botonEditar.setAttribute("aria-label", `Editar ${administrador.usuario}`);
  botonBorrar.setAttribute("aria-label", `Borrar ${administrador.usuario}`);

  if (administrador.id === idSesion) { // nadie se puede borrar a sí mismo
    botonBorrar.disabled = true;
    botonBorrar.title = "No te puedes borrar a ti mismo";
    botonBorrar.closest("a").replaceWith(botonBorrar); // quita el enlace, porque si no el clic seguiría llevando a la página
  }
  return item;
}

async function listarAdministradores() {
  try {
    const administradores = await controlador.obtenerAdministradores();
    const idSesion = await controlador.idUsuarioSesion();
    administradores.forEach((administrador, indice) => {
      seccion.insertBefore(crearAdministradorHTML(administrador, indice + 1, idSesion), filaAnadir);
    });
  } catch (error) {
    console.error("No se pudieron cargar los administradores:", error);
  }
}

iniciarComun();
listarAdministradores();
