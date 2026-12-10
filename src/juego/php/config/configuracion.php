<?php
    /* Ruta del archivo que guarda el estado de producción */
    // Archivo con el estado de producción: "1" (disponible) o "0" (apagado).
    // Va en un archivo porque PHP borra sus variables al acabar cada petición.
    // Lo escribe el interruptor del administrador (cambiarProduccion) y lo
    // lee comprobarJuego. Tiene que existir siempre.
    define('ARCHIVO_PRODUCCION', __DIR__ . '/../../../admin/php/config/produccion.txt');

    /* Datos de conexión a la base de datos */
    // Datos de conexión a la base de datos. No se escriben aquí: se leen de
    // las variables de entorno del servidor (en Plesk, en la configuración
    // de PHP del dominio), para que el usuario y la contraseña no estén en el código.
    /*
    define('SERVIDOR', getenv('SERVIDOR'));
    define('BBDD', getenv('BBDD'));
    define('USUARIO', getenv('USUARIO'));
    define('PASSWORD', getenv('PASSWORD'));
    define('PREFIJO', '');
    */
    define('SERVIDOR', 'localhost');
    define('BBDD', 'JuegoDelDado');
    define('USUARIO', 'root');
    define('PASSWORD', '');
    define('PREFIJO', '');
?>