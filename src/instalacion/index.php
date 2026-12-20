<?php
    session_start();

    if(isset($_GET['reiniciar'])){ // enlace "Volver al paso 1" del segundo formulario
        unset($_SESSION['paso']);
        header('Location: index.php');
        exit;
    }

    require_once __DIR__ .'/php/controladores/CInstalacion.php';

    $controlador = new CInstalacion();

    // enviar1 y enviar2 son los botones de cada formulario, así se sabe cuál se ha enviado
    if(isset($_POST['enviar1'])){
        $controlador->configurar();
    } elseif(isset($_POST['enviar2'])){
        $controlador->datosIniciales();
    } else {
        $controlador->inicio();
    }

    // los datos que se muestran en los formularios; al acabar la instalación ya se ha borrado, pero sus datos ya están cargados
    if(file_exists(__DIR__ .'/php/config/configuracion.php')){
        require_once __DIR__ .'/php/config/configuracion.php';
    }

    $error = $controlador->mensaje;

    require_once __DIR__ . '/php/vistas/'.$controlador->vista.'.php'; // el controlador decide qué vista se muestra
?>