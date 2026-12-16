<?php
    session_start();
    header('Content-Type: application/json; charset=utf-8');

    require_once __DIR__ . '/config/configuracion.php';

    $controlador = $_GET['controlador'] ?? ''; // nombre de la clase PHP a usar (CEtapa, CEstados...)
    $accion = $_GET['accion'] ?? ''; // método de esa clase que se ejecuta

    $datosPost = null; // datos que llegan por POST en formato JSON (null si no llega nada)
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $datosPost = json_decode(file_get_contents('php://input'), true);
    }

    // PROTECCIÓN DE LA ADMINISTRACIÓN: sin sesión iniciada solo se deja usar CSesion (para poder entrar).
    // CSesion->iniciarSesion guarda 'idUsuario' en $_SESSION cuando el usuario y la contraseña son correctos.
    // Se responde con el código 401 (no autorizado) y peticion.js, al verlo, manda al usuario a la pantalla de login.
    if ($controlador !== 'CSesion' && !isset($_SESSION['idUsuario'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'mensaje' => 'Sesión no iniciada']);
        exit;
    }

    // GESTIÓN DE ADMINISTRADORES: que solo la usen los superadministradores (tipo 's') lo comprueba
    // CUsuario en cada función con esSuperAdmin(). Ocultar la pestaña del nav (VNav.js) no basta,
    // porque cualquiera podría llamar a PHP directamente.

    $archivo = __DIR__ . '/controladores/' . $controlador . '.php';
    if (preg_match('/^C[A-Za-z]+$/', $controlador) && file_exists($archivo)) { // solo letras y empezando por C, así no se puede cargar otro archivo con "../"
        require_once $archivo;
    }

    if (class_exists($controlador) && method_exists($controlador, $accion)) {
        $objCont = new $controlador();
        $resultado = $objCont->$accion($datosPost); // los métodos que no necesitan datos simplemente lo ignoran
    } else {
        $resultado = ['ok' => false, 'mensaje' => 'Acción no válida'];
    }

    echo json_encode($resultado);
?>