<?php

    require_once __DIR__ . '/../modelos/MUsuario.php';
    class CUsuario {

        private $modelo;
        public function __construct(){
            $this->modelo = new MUsuario();
        }

        // ESTA CARPETA (admin) NO TIENE INICIO DE SESIÓN: nunca hay $_SESSION['tipo'], así que si se
        // comprobara como en adminConInicio no dejaría hacer nada. Aquí cualquiera puede gestionar administradores.
        // En src/adminConInicio esta función sí mira que el usuario de la sesión sea superadministrador ('s').
        private function esSuperAdmin(){
            return true;
        }

        // true si el tipo es válido: 'a' (administrador normal) o 's' (superadministrador).
        // Lo usan crearUsuario y editarUsuario
        private function esTipoValido($tipo){
            return $tipo === 'a' || $tipo === 's';
        }

        // true si el id es el del usuario que ha iniciado sesión: nadie se puede borrar ni cambiar su propio tipo.
        // En admin (sin inicio de sesión) nunca hay $_SESSION['idUsuario'], así que siempre es false.
        // (int) en los dos: uno puede llegar como texto ("3") y el otro como número (3)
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
            if(strlen($usuario) > 40)
                return ['ok' => false, 'mensaje' => 'El usuario no puede tener más de 40 caracteres'];
            // el tipo del usuario NUEVO: 'a' (administrador normal) o 's' (superadministrador).
            // Quién puede crear usuarios ya lo ha comprobado esSuperAdmin() arriba
            if(!$this->esTipoValido($tipo))
                return ['ok' => false, 'mensaje' => 'El tipo tiene que ser Admin o Superadmin'];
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

            $filas = $this->modelo->consultarUsuarioPorId($id);
            if(!$filas)
                return ['ok' => false, 'mensaje' => 'El usuario no existe'];

            // TIPO: el superadmin puede hacer superadmin a un admin ('a' -> 's') o al revés ('s' -> 'a').
            // Si no llega tipo, se deja el que tenía
            $tipoActual = $filas[0]['tipo'];
            $tipo = $datos['tipo'] ?? $tipoActual;
            if(!$this->esTipoValido($tipo))
                return ['ok' => false, 'mensaje' => 'El tipo tiene que ser Admin o Superadmin'];
            // nadie puede cambiar su propio tipo (como con el borrado): así un superadmin no se quita los permisos
            // a sí mismo por error
            if($tipo !== $tipoActual && $this->esUsuarioDeLaSesion($id))
                return ['ok' => false, 'mensaje' => 'No puedes cambiar tu propio tipo'];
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
                    if($tipo !== $tipoActual) // solo si ha cambiado; va en la misma transacción que el nombre y la contraseña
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

        // borra cualquier administrador, también superadministradores, menos al que ha iniciado sesión
        public function borrarUsuario($datos){
            if(!$this->esSuperAdmin())
                return ['ok' => false, 'mensaje' => 'Solo el super admin puede borrar usuarios'];

            $id = (int)($datos['id'] ?? 0);
            // nadie se puede borrar a sí mismo: así siempre queda al menos el superadministrador que está dentro.
            // En admin (sin inicio de sesión) se puede borrar a cualquiera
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
