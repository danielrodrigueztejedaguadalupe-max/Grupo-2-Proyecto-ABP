// MODELO (administración): sesión del administrador. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php
export class MSesion {
    // envía usuario y contraseña por POST a CSesion iniciarSesion (POST para que no viajen en la URL)
    // devuelve { ok: true, usuario, tipo } si son correctos o { ok: false, mensaje } si no
    async iniciarSesion(usuario, password) {
        return pedirAPhp("CSesion", "iniciarSesion", { usuario, password });
    }

    // cierra la sesión en el servidor
    async cerrarSesion() {
        return pedirAPhp("CSesion", "cerrarSesion");
    }
}
