// MODELO (administración): sesión del administrador. No toca el HTML.
import { pedirAPhp } from "./peticion.js"; // importa la función común que habla con index.php

// respuesta de datosSesion guardada para toda la página: VNav.js y la vista de la página la necesitan
// las dos, y así solo se pide una vez a PHP (cada uno crea su Controlador, pero este archivo se carga
// una sola vez por página, así que la variable la comparten)
let sesionPedida = null;

export class MSesion {
    // envía usuario y contraseña por POST a CSesion iniciarSesion (POST para que no viajen en la URL)
    // devuelve { ok: true, usuario, tipo } si son correctos o { ok: false, mensaje } si no
    async iniciarSesion(usuario, password) {
        return pedirAPhp("CSesion", "iniciarSesion", { usuario, password });
    }

    // pide a CSesion datosSesion quién ha iniciado sesión (solo la primera vez en cada página)
    // devuelve { ok: true, id, usuario, tipo } o { ok: false } si no hay sesión
    async obtenerSesion() {
        sesionPedida ??= pedirAPhp("CSesion", "datosSesion"); // ??= : solo se hace la petición si aún no se había hecho
        return sesionPedida;
    }

    // cierra la sesión en el servidor
    async cerrarSesion() {
        return pedirAPhp("CSesion", "cerrarSesion");
    }
}
