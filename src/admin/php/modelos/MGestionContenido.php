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

    }
?>
