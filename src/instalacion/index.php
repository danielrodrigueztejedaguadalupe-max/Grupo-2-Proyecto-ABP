<?php
    session_start();

    require_once 'Controladores/CInstalacion.php';

    $controlador = new CInstalacion();

    if(isset($_POST['enviar1'])){
        $controlador->configurar();
    } elseif(isset($_POST['enviar2'])){
        $controlador->datosIniciales();
    } else {
        $controlador->inicio();
    }

    require_once 'configuracion.php';

    $error = $controlador->mensaje;

    require_once 'Vistas/'.$controlador->vista.'.php';
?>
