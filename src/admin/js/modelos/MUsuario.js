import { pedirAPhp } from "./peticion.js";

export class MUsuario {
    async obtenerUsuarios() {
        const datos = await pedirAPhp("CUsuario", "datosUsuarios");
        if (!datos.ok) throw new Error(datos.mensaje);
        return datos.usuarios;
    }

    async crearUsuario(datos) {
        return pedirAPhp("CUsuario", "crearUsuario", datos);
    }

    async editarUsuario(datos) {
        return pedirAPhp("CUsuario", "editarUsuario", datos);
    }

    async borrarUsuario(id) {
        return pedirAPhp("CUsuario", "borrarUsuario", { id });
    }
}
