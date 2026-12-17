<?php

    require_once __DIR__ . '/../modelos/MUsuario.php';
    class CSesion {

        private $modelo;
        public function __construct(){
            $this->modelo = new MUsuario();
        }

        public function iniciarSesion($datos){
            $usuario = trim($datos['usuario'] ?? '');
            $password = $datos['password'] ?? '';

            if($usuario === '' || $password === ''){
                return ['ok' => false, 'mensaje' => 'Escribe el usuario y la contraseña'];
            }

            try{
                $fila = $this->modelo->consultarUsuario($usuario);
            }catch(PDOException $e){
                return ['ok' => false, 'mensaje' => 'No se ha podido conectar con la base de datos'];
            }
            // password_verify compara la contraseña con el hash guardado; el mensaje es el mismo en los dos casos para no dar pistas
            if($fila === null || !password_verify($password, $fila['password'])){
                return ['ok' => false, 'mensaje' => 'Usuario o contraseña incorrectos'];
            }

            session_regenerate_id(true); // cambia el id de la sesión al entrar, por seguridad
            $_SESSION['idUsuario'] = $fila['id'];
            $_SESSION['usuario'] = $fila['usuario'];
            $_SESSION['tipo'] = $fila['tipo']; // 'a' administrador, 's' superadministrador

            return ['ok' => true, 'usuario' => $fila['usuario'], 'tipo' => $fila['tipo']];
        }

        // devuelve quién ha iniciado sesión
        public function datosSesion(){
            if(!isset($_SESSION['idUsuario'])){
                return ['ok' => false];
            }
            return ['ok' => true, 'id' => $_SESSION['idUsuario'], 'usuario' => $_SESSION['usuario'], 'tipo' => $_SESSION['tipo']];
        }

        public function cerrarSesion(){
            $_SESSION = [];
            session_destroy();
            return ['ok' => true];
        }

    }

?>
