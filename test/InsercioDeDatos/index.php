<?php
    require_once 'config.php';
    require_once 'Controladores/CJuego.php';

    $controlador = new CJuego();

    $acciones = ['inicio', 'traerEstados', 'preguntasRespuestas', 'insertarDatos', 'vaciarDatos']; // solo se ejecutan acciones de esta lista

    $accion = $_GET['accion'] ?? 'inicio';

    if(!in_array($accion, $acciones)){
        $accion = 'inicio';
    }

    try{
        $datos = $controlador->$accion();
    }catch(PDOException $e){
        $controlador->vista = 'VInsercion';
        $controlador->mensaje = 'No se ha podido conectar con la base de datos JuegoDelDado';
        $datos = false;
    }

    require 'Vistas/'.$controlador->vista.'.php';
?>
