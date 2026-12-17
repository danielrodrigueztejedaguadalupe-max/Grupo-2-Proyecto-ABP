<?php

    require_once __DIR__ . '/../modelos/MUsuario.php';
    class CUsuario {

        private $modelo;
        public function __construct(){
            $this->modelo = new MUsuario();
        }

        // solo el superadministrador ('s') puede usar este controlador
        private function esSuperAdmin(){
            return isset($_SESSION['tipo']) && $_SESSION['tipo'] === 's';
        }

        private function esTipoValido($tipo){
            return $tipo === 'a' || $tipo === 's';
        }

        // comprueba lo mismo que validarPassword de VComun.js; devuelve el mensaje del error o '' si es válida
        private function validarPassword($password){
            if(strlen($password) < 8)
                return 'La contraseña debe tener al menos 8 caracteres.';
            if(!preg_match('/[a-z]/', $password))
                return 'La contraseña debe tener al menos una letra minúscula.';
            if(!preg_match('/[A-Z]/', $password))
                return 'La contraseña debe tener al menos una letra mayúscula.';
            if(!preg_match('/[0-9]/', $password))
                return 'La contraseña debe tener al menos un número.';
            if(!preg_match('/^[a-zA-Z0-9.,_!@#$%&*?-]+$/', $password))
                return 'La contraseña solo puede tener letras sin tilde ni ñ, números y estos símbolos: . , _ - ! @ # $ % & * ?';
            return '';
        }

        // true si el id es el del usuario que ha entrado: nadie se puede borrar ni cambiar su propio tipo
        private function esUsuarioDeLaSesion($id){
            return isset($_SESSION['idUsuario']) && (int)$_SESSION['idUsuario'] === (int)$id;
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
            $errorPassword = $this->validarPassword($password);
            if($errorPassword !== '')
                return ['ok' => false, 'mensaje' => $errorPassword];
            if(strlen($usuario) > 40)
                return ['ok' => false, 'mensaje' => 'El usuario no puede tener más de 40 caracteres'];
            if(!$this->esTipoValido($tipo))
                return ['ok' => false, 'mensaje' => 'El tipo tiene que ser Admin o Superadmin'];
            if($this->modelo->consultarPorNombre($usuario))
                return ['ok' => false, 'mensaje' => 'Ese usuario ya existe'];

            try{
                $this->modelo->crearUsuario($usuario, password_hash($password, PASSWORD_BCRYPT), $tipo);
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

            $filas = $this->modelo->consultarUsuarioPorId($id);
            if(!$filas)
                return ['ok' => false, 'mensaje' => 'El usuario no existe'];
            $tipoActual = $filas[0]['tipo'];
            $tipo = $datos['tipo'] ?? $tipoActual;
            if(!$this->esTipoValido($tipo))
                return ['ok' => false, 'mensaje' => 'El tipo tiene que ser Admin o Superadmin'];
            if($tipo !== $tipoActual && $this->esUsuarioDeLaSesion($id))
                return ['ok' => false, 'mensaje' => 'No puedes cambiar tu propio tipo'];
            if($usuario === '')
                return ['ok' => false, 'mensaje' => 'Rellena el usuario'];
            if(strlen($usuario) > 40)
                return ['ok' => false, 'mensaje' => 'El usuario no puede tener más de 40 caracteres'];

            $errorPassword = $password !== '' ? $this->validarPassword($password) : ''; // solo se valida si llega una nueva
            if($errorPassword !== '')
                return ['ok' => false, 'mensaje' => $errorPassword];

            $repetido = $this->modelo->consultarPorNombre($usuario);
            if($repetido && $repetido[0]['id'] != $id)
                return ['ok' => false, 'mensaje' => 'Ese usuario ya existe'];

            try{
                $this->modelo->empezarTransaccion();
                    $this->modelo->editarUsuario($id, $usuario);
                    if($password !== '') // si llega vacía se queda la que tenía
                        $this->modelo->editarPassword($id, password_hash($password, PASSWORD_BCRYPT));
                    if($tipo !== $tipoActual)
                        $this->modelo->editarTipo($id, $tipo);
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

            $id = (int)($datos['id'] ?? 0);
            if($this->esUsuarioDeLaSesion($id))
                return ['ok' => false, 'mensaje' => 'No te puedes borrar a ti mismo'];

            try{
                if($this->modelo->borrarUsuario($id) === 0)
                    return ['ok' => false, 'mensaje' => 'El usuario no existe'];
                return ['ok' => true];
            }
            catch(PDOException $e){
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudo borrar el usuario'];
            }
        }

    }

?>