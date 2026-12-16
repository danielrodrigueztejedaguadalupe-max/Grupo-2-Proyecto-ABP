// MODELO (administración): administradores de la tabla usuario_admin. No toca el HTML.
// Todas las peticiones van al controlador PHP CUsuario (php/controladores/CUsuario.php).
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MAdministrador {
    // devuelve todos los administradores: [{ id, usuario, tipo }, ...] (PHP nunca manda la contraseña)
    // CUsuario datosUsuarios responde { ok: true, usuarios: [...] } o { ok: false, mensaje }
    async obtenerAdministradores() {
        const respuesta = await pedirAPhp("CUsuario", "datosUsuarios");
        if (!respuesta.ok) throw new Error(respuesta.mensaje); // si PHP no los da, la vista lo trata como un error
        return respuesta.usuarios;
    }

    // manda { usuario, password, tipo } por POST (así la contraseña no viaja en la URL)
    // devuelve { ok: true } o { ok: false, mensaje }
    async insertarAdministrador(datos) {
        return pedirAPhp("CUsuario", "crearUsuario", datos);
    }

    // manda { id, usuario, password, tipo } por POST; password vacía = PHP no la cambia
    // devuelve { ok: true } o { ok: false, mensaje }
    async modificarAdministrador(datos) {
        return pedirAPhp("CUsuario", "editarUsuario", datos);
    }

    // manda { id } por POST; PHP borra a cualquiera menos al usuario de la sesión
    // devuelve { ok: true } o { ok: false, mensaje }
    async borrarAdministrador(datos) {
        return pedirAPhp("CUsuario", "borrarUsuario", datos);
    }
}
