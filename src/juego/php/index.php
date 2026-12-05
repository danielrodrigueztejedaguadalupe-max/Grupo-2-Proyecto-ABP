<?php
    session_start();

    define('SERVIDOR', 'localhost');
    define('BBDD', 'JuegoDelDado');
    define('USUARIO', 'root');
    define('PASSWORD', '');

    require_once 'Controladores/CPartida.php';

    $controlador = new CPartida();

    if(isset($_GET['accion']) && method_exists($controlador, $_GET['accion'])){
        $accion = $_GET['accion'];
        $datos = $controlador->$accion();
    } else {
        $datos = [
            'ok' => false,
            'mensaje' => 'Acción no válida'
        ];
    }

    require_once 'Vistas/'.$controlador->vista.'.php';
?>