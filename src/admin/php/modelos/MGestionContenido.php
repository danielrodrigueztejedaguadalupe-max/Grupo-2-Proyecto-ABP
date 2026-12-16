<?php
    require_once __DIR__ . '/MConexion.php';

    class MGestionContenido extends MConexion {

        // Cuenta los textos (de etapas, preguntas y respuestas) con el inglés vacío; devuelve null si la consulta falla
        public function contarSinTraducir(){
            $sql = "SELECT
                        (SELECT COUNT(*) FROM ".PREFIJO."etapas WHERE texto_en IS NULL OR texto_en = '') +
                        (SELECT COUNT(*) FROM ".PREFIJO."preguntas WHERE texto_en IS NULL OR texto_en = '') +
                        (SELECT COUNT(*) FROM ".PREFIJO."respuestas WHERE texto_en IS NULL OR texto_en = '') AS sinTraducir
            ";
            $filas = $this->fetchTodo($sql);
            return $filas ? (int)$filas[0]['sinTraducir'] : null;
        }

        private function contar($sql){
            $filas = $this->fetchTodo($sql);
            return $filas ? (int)$filas[0]['total'] : null;
        }

        public function contarFilas($tabla){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO.$tabla;
            return $this->contar($sql);
        }

        public function contarRespuestasVacias(){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO."respuestas
                    WHERE texto_es IS NULL OR texto_es = ''
            ";
            return $this->contar($sql);
        }

        public function contarPreguntasSinRespuestas(){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO."preguntas
                    WHERE id NOT IN (SELECT idPregunta FROM ".PREFIJO."respuestas)
            ";
            return $this->contar($sql);
        }

        public function contarEtapasSinPreguntas(){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO."etapas
                    WHERE id NOT IN (SELECT idEtapa FROM ".PREFIJO."preguntas WHERE idEtapa IS NOT NULL)
            ";
            return $this->contar($sql);
        }

        public function contarErroresClaves(){
            $sql = "SELECT
                        (SELECT COUNT(*) FROM ".PREFIJO."preguntas WHERE idEtapa NOT IN (SELECT id FROM ".PREFIJO."etapas)) +
                        (SELECT COUNT(*) FROM ".PREFIJO."respuestas WHERE idPregunta NOT IN (SELECT id FROM ".PREFIJO."preguntas)) +
                        (SELECT COUNT(*) FROM ".PREFIJO."respuestas WHERE idBarrera NOT IN (SELECT id FROM ".PREFIJO."barreras)) +
                        (SELECT COUNT(*) FROM ".PREFIJO."estados WHERE idCategoria NOT IN (SELECT id FROM ".PREFIJO."categorias)) +
                        (SELECT COUNT(*) FROM ".PREFIJO."requerimientos WHERE idPregunta NOT IN (SELECT id FROM ".PREFIJO."preguntas)) +
                        (SELECT COUNT(*) FROM ".PREFIJO."requerimientos WHERE idEstado NOT IN (SELECT id FROM ".PREFIJO."estados)) AS total
            ";
            return $this->contar($sql);
        }

    }
?>
