// MODELO (administración): sesión del administrador. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

let sesionPedida = null; // se guarda la respuesta para pedirla a PHP solo una vez por página

export class MSesion {
    // devuelve { ok: true, usuario, tipo } o { ok: false, mensaje }
    async iniciarSesion(usuario, password) {
        return pedirAPhp("CSesion", "iniciarSesion", { usuario, password });
    }

    // quién ha iniciado sesión: { ok: true, id, usuario, tipo } o { ok: false }
    async obtenerSesion() {
        sesionPedida ??= pedirAPhp("CSesion", "datosSesion"); // ??= solo hace la petición si sesionPedida todavía es null
        return sesionPedida;
    }

    async cerrarSesion() {
        return pedirAPhp("CSesion", "cerrarSesion");
    }
}
