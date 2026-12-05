<?php
    require_once 'Datos/conexion.php';

    class MPartida extends Conexion {

        public function obtenerCategorias(){
            $sql = "SELECT id, codigo FROM categorias ORDER BY id";

            return $this->fetchTodo($sql);
        }

        public function obtenerEstadosCategoria($idCategoria){
            $sql = "SELECT id, codigo
                    FROM estados
                    WHERE idCategoria = ?";

            return $this->fetchTodo($sql, [$idCategoria]);
        }

        public function obtenerEtapa($idEtapa){
            $sql = "SELECT id, texto_es FROM etapas WHERE id = ?";

            return $this->fetchUno($sql, [$idEtapa]);
        }

        public function contarEtapas(){
            $sql = "SELECT COUNT(*) AS total FROM etapas";

            $fila = $this->fetchUno($sql);

            return $fila['total'];
        }

        public function obtenerPreguntas($idEtapa){
            $sql = "SELECT id, posicion, texto_es
                    FROM preguntas
                    WHERE idEtapa = ?
                    ORDER BY posicion";

            return $this->fetchTodo($sql, [$idEtapa]);
        }

        public function obtenerRespuestas($idPregunta){
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, barreras.codigo AS barrera
                    FROM respuestas
                    LEFT JOIN barreras ON respuestas.idBarrera = barreras.id
                    WHERE respuestas.idPregunta = ?
                    ORDER BY respuestas.numRespuesta";

            return $this->fetchTodo($sql, [$idPregunta]);
        }

        public function obtenerRequerimientos($idPregunta, $numRespuesta){
            $sql = "SELECT requerimientos.idEstado, estados.idCategoria
                    FROM requerimientos
                    INNER JOIN estados ON requerimientos.idEstado = estados.id
                    WHERE requerimientos.idPregunta = ? AND requerimientos.numRespuesta = ?";

            return $this->fetchTodo($sql, [$idPregunta, $numRespuesta]);
        }
    }
?>
