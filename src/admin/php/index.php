<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/config/configuracion.php';

$controlador = $_GET['controlador'] ?? '';
$accion = $_GET['accion'] ?? '';
/*
$datos = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
}*/

$archivo = __DIR__ . '/controladores/' . $controlador . '.php';
if ($controlador !== '' && file_exists($archivo)) {
    require_once $archivo;
}

if (class_exists($controlador) && method_exists($controlador, $accion)) {
    $objCont = new $controlador();
    $datos = $objCont->$accion();
} else {
    $datos = [
        'ok' => false,
        'mensaje' => 'Acción no válida',
        'archivo' => $archivo,
        'archivo_existe' => file_exists($archivo),
        'clase_existe' => class_exists($controlador),
    ];
}

echo json_encode($datos);