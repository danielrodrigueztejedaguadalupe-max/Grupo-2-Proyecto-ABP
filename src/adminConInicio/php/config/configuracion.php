<?php
    // Archivo con el estado de producción: "1" (disponible) o "0" (apagado).
    // Va en un archivo porque PHP borra sus variables al acabar cada petición.
    // Lo escribe el interruptor del administrador (cambiarProduccion) y lo
    // lee comprobarJuego. Tiene que existir siempre.
    // adminConInicio es una copia de admin: usa el MISMO archivo que admin, porque es el que lee
    // el juego (src/juego/php/config/configuracion.php). Así el interruptor funciona desde las dos carpetas.
    define('ARCHIVO_PRODUCCION', __DIR__ . '/../../../admin/php/config/produccion.txt');

    define('SERVIDOR', 'localhost');
    define('BBDD', 'JuegoDelDado');
    define('USUARIO', 'root');
    define('PASSWORD', '');
    define('PREFIJO', '');
?>
