<?php
    require_once 'Datos/conexion.php';

    class MPreguntas extends Conexion {

        public function obtenerEtapas(){
            $sql = "SELECT id, posicion, texto_es, texto_en FROM etapas ORDER BY posicion";

            return $this->fetchTodo($sql);
        }

        public function obtenerEtapa($idEtapa){
            $sql = "SELECT id, posicion, texto_es, texto_en FROM etapas WHERE id = ?";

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
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en,
                           barreras.codigo AS barrera,
                           GROUP_CONCAT(estados.codigo ORDER BY estados.id SEPARATOR ',') AS requisitos
                    FROM respuestas
                    LEFT JOIN barreras ON respuestas.idBarrera = barreras.id
                    LEFT JOIN requerimientos ON requerimientos.idPregunta = respuestas.idPregunta
                        AND requerimientos.numRespuesta = respuestas.numRespuesta
                    LEFT JOIN estados ON requerimientos.idEstado = estados.id
                    WHERE respuestas.idPregunta = ?
                    GROUP BY respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en, barreras.codigo
                    ORDER BY respuestas.numRespuesta";

            return $this->fetchTodo($sql, [$idPregunta]); // requisitos de cada respuesta juntos en una sola columna
        }
    }
?>
