<?php
    require_once __DIR__ . '/MConexion.php';

    class MUsuario extends MConexion {

        // devuelve la fila de un usuario con su contraseña cifrada (null si no existe), para iniciar sesión
        public function consultarUsuario($usuario){
            $sql = "SELECT id,usuario,password,tipo
                    FROM ".PREFIJO."usuarios_admin
                    WHERE usuario = ?
            ";
            $filas = $this->fetchTodo($sql,[$usuario]);
            return $filas[0] ?? null;
        }

        public function consultarUsuarios(){
            $sql = "SELECT id, usuario, tipo FROM ".PREFIJO."usuarios_admin
                    ORDER BY id
            ";
            return $this->fetchTodo($sql);
        }

        public function consultarUsuarioPorId($idUsuario){
            $sql = "SELECT id, usuario, tipo FROM ".PREFIJO."usuarios_admin
                    WHERE id = ?
            ";
            return $this->fetchTodo($sql, [$idUsuario]);
        }

        public function consultarPorNombre($usuario){
            $sql = "SELECT id FROM ".PREFIJO."usuarios_admin
                    WHERE usuario = ?
            ";
            return $this->fetchTodo($sql, [$usuario]);
        }

        public function crearUsuario($usuario, $password, $tipo){
            $sql = "INSERT INTO ".PREFIJO."usuarios_admin(usuario,password,tipo) VALUES(
                        ?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$usuario, $password, $tipo]);
        }

        public function editarUsuario($idUsuario, $usuario){
            $sql = "UPDATE ".PREFIJO."usuarios_admin SET
                        usuario = ?
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$usuario, $idUsuario]);
        }

        public function editarPassword($idUsuario, $password){
            $sql = "UPDATE ".PREFIJO."usuarios_admin SET
                        password = ?
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$password, $idUsuario]);
        }

        public function editarTipo($idUsuario, $tipo){
            $sql = "UPDATE ".PREFIJO."usuarios_admin SET
                        tipo = ?
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$tipo, $idUsuario]);
        }

        // devuelve cuántas filas ha borrado (0 si no existía)
        public function borrarUsuario($idUsuario){
            $sql = "DELETE FROM ".PREFIJO."usuarios_admin
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$idUsuario]);
        }

    }
?>
