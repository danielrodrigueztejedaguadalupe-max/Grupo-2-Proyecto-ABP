<?php
    require_once __DIR__ . '/MConexion.php';

    class MUsuario extends MConexion {

        // Usado por el controlador de Sesión
        // busca un administrador por su nombre de usuario y devuelve su fila (id, usuario, password cifrada, tipo)
        // devuelve null si no existe
        // la tabla es "usuario_admin": es la que crea el instalador (src/instalacion) con la contraseña ya cifrada con password_hash
        public function consultarUsuario($usuario){
            $sql = "SELECT id,usuario,password,tipo
                    FROM ".PREFIJO."usuario_admin
                    WHERE usuario = ?
            "; // el "?" se rellena con execute (consulta preparada), así no hay inyección SQL
            $filas = $this->fetchTodo($sql,[$usuario]); // fetchTodo devuelve una lista (vacía si no hay o si falla)
            return $filas[0] ?? null; // el usuario es único, así que basta con la primera fila
        }

        public function consultarUsuarios(){
            $sql = "SELECT id, usuario, tipo FROM ".PREFIJO."usuario_admin
                    ORDER BY id
            ";
            return $this->fetchTodo($sql);
        }

        public function consultarUsuarioPorId($idUsuario){
            $sql = "SELECT id, usuario, tipo FROM ".PREFIJO."usuario_admin
                    WHERE id = ?
            ";
            return $this->fetchTodo($sql, [$idUsuario]);
        }

        public function consultarPorNombre($usuario){
            $sql = "SELECT id FROM ".PREFIJO."usuario_admin
                    WHERE usuario = ?
            ";
            return $this->fetchTodo($sql, [$usuario]);
        }

        public function crearUsuario($usuario, $password, $tipo){
            $sql = "INSERT INTO ".PREFIJO."usuario_admin(usuario,password,tipo) VALUES(
                        ?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$usuario, $password, $tipo]);
        }

        public function editarUsuario($idUsuario, $usuario){
            $sql = "UPDATE ".PREFIJO."usuario_admin SET
                        usuario = ?
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$usuario, $idUsuario]);
        }

        public function editarPassword($idUsuario, $password){
            $sql = "UPDATE ".PREFIJO."usuario_admin SET
                        password = ?
                        WHERE id = ?
                    ";
            return $this->ejecutarCambio($sql, [$password, $idUsuario]);
        }

        public function borrarUsuario($idUsuario){
            $sql = "DELETE FROM ".PREFIJO."usuario_admin
                        WHERE id = ? AND tipo = 'a'
                    ";
            return $this->ejecutarCambio($sql, [$idUsuario]);
        }

    }
?>
