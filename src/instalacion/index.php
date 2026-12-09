<?php
    session_start();

    require_once __DIR__ .'/php/controladores/CInstalacion.php';

    $controlador = new CInstalacion();

    if(isset($_POST['enviar1'])){
        $controlador->configurar();
    } elseif(isset($_POST['enviar2'])){
        $controlador->datosIniciales();
    } else {
        $controlador->inicio();
    }

    require_once __DIR__ .'/php/config/configuracion.php';

    $error = $controlador->mensaje;

    require_once __DIR__ . '/php/vistas/'.$controlador->vista.'.php';
?>
