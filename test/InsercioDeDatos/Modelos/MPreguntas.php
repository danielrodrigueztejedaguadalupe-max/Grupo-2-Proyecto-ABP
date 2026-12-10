<?php
    require_once 'Datos/conexion.php';

    class MPreguntas extends Conexion {

        public function obtenerEtapas(){
            $sql = "SELECT id, texto_es FROM etapas ORDER BY id";

            return $this->fetchTodo($sql);
        }

        public function obtenerEtapa($idEtapa){
            $sql = "SELECT id, texto_es FROM etapas WHERE id = ?";

            return $this->fetchUno($sql, [$idEtapa]);
        }

        public function obtenerPreguntas($idEtapa){
            $sql = "SELECT id, posicion, texto_es, texto_en
                    FROM preguntas
                    WHERE idEtapa = ?
                    ORDER BY posicion";

            return $this->fetchTodo($sql, [$idEtapa]);
        }

        public function obtenerRespuestas($idPregunta){
            $sql = "SELECT numRespuesta, texto_es, texto_en, idBarrera
                    FROM respuestas
                    WHERE idPregunta = ?
                    ORDER BY numRespuesta";

            return $this->fetchTodo($sql, [$idPregunta]);
        }
    }
?>