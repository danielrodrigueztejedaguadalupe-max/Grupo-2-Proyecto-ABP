// MODELO (administración): administradores de la tabla usuarios_admin. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

export class MAdministrador {
    // devuelve [{ id, usuario, tipo }, ...]
    async obtenerAdministradores() {
        const respuesta = await pedirAPhp("CUsuario", "datosUsuarios");
        if (!respuesta.ok) throw new Error(respuesta.mensaje);
        return respuesta.usuarios;
    }

    async insertarAdministrador(datos) {
        return pedirAPhp("CUsuario", "crearUsuario", datos);
    }

    // si la contraseña va vacía, PHP no la cambia
    async modificarAdministrador(datos) {
        return pedirAPhp("CUsuario", "editarUsuario", datos);
    }

    async borrarAdministrador(datos) {
        return pedirAPhp("CUsuario", "borrarUsuario", datos);
    }
}
