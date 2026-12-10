<?php
    require_once 'Datos/conexion.php';

    class MEstados extends Conexion {

        public function obtenerEstados(){
            $sql = "SELECT estados.id, estados.codigo, categorias.codigo AS categoria
                    FROM estados
                    INNER JOIN categorias ON estados.idCategoria = categorias.id
                    ORDER BY estados.id";

            return $this->fetchTodo($sql);
        }
    }
?>