<?php
    require_once __DIR__ . '/../conexion.php';

    class MPartida extends Conexion {

        public function obtenerCategorias(){
            $sql = "SELECT id, codigo FROM ".PREFIJO."categorias ORDER BY id";

            return $this->fetchTodo($sql);
        }

        public function obtenerEstadosCategoria($idCategoria){
            $sql = "SELECT id, codigo
                    FROM ".PREFIJO."estados
                    WHERE idCategoria = ?";

            return $this->fetchTodo($sql, [$idCategoria]);
        }

        // Suma los textos sin inglés (texto_en NULL) de etapas, preguntas y
        // respuestas (las respuestas sin español no cuentan).
        // Devuelve null si la consulta falla.
        public function contarSinTraducir(){
            $sql = "SELECT
                        (SELECT COUNT(*) FROM ".PREFIJO."etapas WHERE texto_en IS NULL)
                      + (SELECT COUNT(*) FROM ".PREFIJO."preguntas WHERE texto_en IS NULL)
                      + (SELECT COUNT(*) FROM ".PREFIJO."respuestas
                         WHERE texto_es IS NOT NULL AND texto_en IS NULL)
                    AS total";

            $fila = $this->fetchUno($sql);

            return $fila['total'] ?? null;
        }

        public function obtenerEtapa($idEtapa){
            $sql = "SELECT id, texto_es FROM ".PREFIJO."etapas WHERE id = ?";

            return $this->fetchUno($sql, [$idEtapa]);
        }

        public function contarEtapas(){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO."etapas";

            $fila = $this->fetchUno($sql);

            return $fila['total'];
        }

        public function obtenerPreguntas($idEtapa){
            $sql = "SELECT id, posicion, texto_es
                    FROM ".PREFIJO."preguntas
                    WHERE idEtapa = ?
                    ORDER BY posicion";

            return $this->fetchTodo($sql, [$idEtapa]);
        }

        public function obtenerRespuestas($idPregunta){
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, barreras.codigo AS barrera
                    FROM ".PREFIJO."respuestas AS respuestas
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    WHERE respuestas.idPregunta = ?
                    ORDER BY respuestas.numRespuesta";

            return $this->fetchTodo($sql, [$idPregunta]);
        }

        public function obtenerRequerimientos($idPregunta, $numRespuesta){
            $sql = "SELECT requerimientos.idEstado, estados.idCategoria
                    FROM ".PREFIJO."requerimientos AS requerimientos
                    INNER JOIN ".PREFIJO."estados AS estados ON requerimientos.idEstado = estados.id
                    WHERE requerimientos.idPregunta = ? AND requerimientos.numRespuesta = ?";

            return $this->fetchTodo($sql, [$idPregunta, $numRespuesta]);
        }
    }
?>