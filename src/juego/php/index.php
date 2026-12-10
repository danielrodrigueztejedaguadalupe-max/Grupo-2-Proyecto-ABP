<?php
    /* Iniciar sesión y cabecera JSON */
    session_start();
    header('Content-Type: application/json; charset=utf-8');

    /* Cargar controlador */
    require_once __DIR__ . '/controladores/CPartida.php';

    $controlador = new CPartida();

    /* Ejecutar acción recibida por GET */
    if(isset($_GET['accion']) && method_exists($controlador, $_GET['accion'])){
        $accion = $_GET['accion'];
        $datos = $controlador->$accion();
    } else {
        $datos = [
            'ok' => false,
            'mensaje' => 'Acción no válida'
        ];
    }

    /* Devolver JSON */
    echo json_encode($datos);
?>