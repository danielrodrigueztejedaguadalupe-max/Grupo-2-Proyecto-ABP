<?php

    require_once __DIR__ . '/../modelos/MUsuario.php';
    class CUsuario {

        private $modelo;
        public function __construct(){
            $this->modelo = new MUsuario();
        }

        private function esSuperAdmin(){
            return isset($_SESSION['tipo']) && $_SESSION['tipo'] === 's';
        }

        public function datosUsuarios(){
            if(!$this->esSuperAdmin())
                return ['ok' => false, 'mensaje' => 'Solo el super admin puede ver los usuarios'];
            return ['ok' => true, 'usuarios' => $this->modelo->consultarUsuarios()];
        }

        public function crearUsuario($datos){
            if(!$this->esSuperAdmin())
                return ['ok' => false, 'mensaje' => 'Solo el super admin puede crear usuarios'];

            $usuario = trim($datos['usuario'] ?? '');
            $password = $datos['password'] ?? '';
            $tipo = $datos['tipo'] ?? 'a';

            if($usuario === '' || $password === '')
                return ['ok' => false, 'mensaje' => 'Rellena el usuario y la contraseña'];
            if(strlen($usuario) > 40)
                return ['ok' => false, 'mensaje' => 'El usuario no puede tener más de 40 caracteres'];
            if($tipo !== 'a')
                return ['ok' => false, 'mensaje' => 'Solo se pueden crear administradores con menos permisos'];
            if($this->modelo->consultarPorNombre($usuario))
                return ['ok' => false, 'mensaje' => 'Ese usuario ya existe'];

            try{
                $this->modelo->crearUsuario($usuario, password_hash($password, PASSWORD_DEFAULT), $tipo);
                return ['ok' => true];
            }
            catch(PDOException $e){
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudo crear el usuario'];
            }
        }

        public function editarUsuario($datos){
            if(!$this->esSuperAdmin())
                return ['ok' => false, 'mensaje' => 'Solo el super admin puede modificar usuarios'];

            $id = $datos['id'] ?? 0;
            $usuario = trim($datos['usuario'] ?? '');
            $password = $datos['password'] ?? '';

            if(!$this->modelo->consultarUsuarioPorId($id))
                return ['ok' => false, 'mensaje' => 'El usuario no existe'];
            if($usuario === '')
                return ['ok' => false, 'mensaje' => 'Rellena el usuario'];
            if(strlen($usuario) > 40)
                return ['ok' => false, 'mensaje' => 'El usuario no puede tener más de 40 caracteres'];

            $repetido = $this->modelo->consultarPorNombre($usuario);
            if($repetido && $repetido[0]['id'] != $id)
                return ['ok' => false, 'mensaje' => 'Ese usuario ya existe'];

            try{
                $this->modelo->empezarTransaccion();
                    $this->modelo->editarUsuario($id, $usuario);
                    if($password !== '')
                        $this->modelo->editarPassword($id, password_hash($password, PASSWORD_DEFAULT));
                $this->modelo->confirmarTransaccion();
                return ['ok' => true];
            }
            catch(PDOException $e){
                $this->modelo->deshacerTransaccion();
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudo modificar el usuario'];
            }
        }

        public function borrarUsuario($datos){
            if(!$this->esSuperAdmin())
                return ['ok' => false, 'mensaje' => 'Solo el super admin puede borrar usuarios'];

            try{
                if($this->modelo->borrarUsuario($datos['id'] ?? 0) === 0)
                    return ['ok' => false, 'mensaje' => 'El usuario no existe o es super admin'];
                return ['ok' => true];
            }
            catch(PDOException $e){
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudo borrar el usuario'];
            }
        }

    }

?>
