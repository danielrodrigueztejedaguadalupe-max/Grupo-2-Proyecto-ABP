<?php
    /* Ruta del archivo que guarda el estado de producción */
    // Archivo con el estado de producción: "1" (disponible) o "0" (apagado).
    // Va en un archivo porque PHP borra sus variables al acabar cada petición.
    // Lo escribe el interruptor del administrador (cambiarProduccion) y lo
    // lee comprobarJuego. Tiene que existir siempre.
    define('ARCHIVO_PRODUCCION', __DIR__ . '/../../../admin/php/config/produccion.txt');

    require_once __DIR__ . '/configdb.php'; // carga los datos de conexión a la base de datos (servidor, bbdd, usuario, password y prefijo)
?>