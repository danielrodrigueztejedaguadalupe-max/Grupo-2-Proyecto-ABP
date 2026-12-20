<?php
    require_once 'config.php';
    require_once 'Controladores/CJuego.php';

    $controlador = new CJuego();

    $acciones = ['inicio', 'traerEstados', 'preguntasRespuestas', 'insertarDatos', 'insertarSuperAdmin', 'vaciarDatos']; // solo se ejecutan acciones de esta lista

    $accion = $_GET['accion'] ?? 'inicio'; // método de CJuego que se ejecuta (index.php?accion=traerEstados)

    if(!in_array($accion, $acciones)){
        $accion = 'inicio';
    }

    try{
        $datos = $controlador->$accion(); // llama al método que se llama como el texto de $accion; las vistas usan lo que devuelve
    }catch(PDOException $e){
        $controlador->vista = 'VInsercion';
        $controlador->mensaje = 'No se ha podido conectar con la base de datos JuegoDelDado';
        $datos = false;
    }

    require 'Vistas/'.$controlador->vista.'.php'; // cada método del controlador decide qué vista se muestra
?>