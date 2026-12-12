<?php
    require_once __DIR__ . '/MConexion.php';

    class MBarrera extends MConexion {

        // Usado por el controlador de Barreras (todas las barreras para rellenar el select de cada respuesta)
        public function consultarBarreras(){
            $sql = "SELECT * FROM ".PREFIJO."barreras
                    ORDER BY id
            ";
            return $this->fetchTodo($sql);
        }

    }
?>
