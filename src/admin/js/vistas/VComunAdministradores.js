// Funciones comunes a las páginas de administradores (insertar, modificar y borrar).
// Antes estaban repetidas en VModificarAdministrador.js y VBorrarAdministrador.js.
import { mostrarAviso } from "./VComun.js"; // diálogo de aviso (en lugar de alert)

// vuelve al listado de administradores
export function volverAlListado() {
  window.location.href = "./listar_administradores.html";
}

// carga el administrador cuyo id llega en la URL (?idAdministrador=ID, desde el lápiz o la papelera del listado)
// controlador (el Controlador de la página), titulo (título del aviso si no existe, ej "No se puede borrar")
// devuelve { administrador: { id, usuario, tipo }, numero, esUnoMismo }, o null si no existe
// (en ese caso ya ha enseñado el aviso y ha vuelto al listado)
export async function cargarAdministradorDeLaURL(controlador, titulo) {
  // id sacado de la URL (Number: en la BD es un número)
  const id = Number(new URLSearchParams(window.location.search).get("idAdministrador"));
  const administradores = await controlador.obtenerAdministradores();
  const posicion = administradores.findIndex((administrador) => administrador.id === id);
  if (posicion === -1) { // id que no existe (o URL sin id)
    await mostrarAviso(titulo, "Ese administrador no existe.");
    volverAlListado();
    return null;
  }
  return {
    administrador: administradores[posicion],
    numero: posicion + 1, // el mismo número que tiene en el listado
    // ¿es el usuario que ha iniciado sesión? (en admin, sin inicio de sesión, idUsuarioSesion es null: nunca)
    esUnoMismo: administradores[posicion].id === await controlador.idUsuarioSesion(),
  };
}
