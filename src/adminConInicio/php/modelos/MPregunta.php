<?php
    require_once __DIR__ . '/MConexion.php';

    class MPregunta extends MConexion {

        // Usado por el controlador de Preguntas y Respuestas (solo las de una etapa)
        public function consultarPreguntasPorEtapa($idEtapa){ // con null devuelve las del backlog, porque <=> es como = pero también compara null
            $sql = "SELECT * FROM ".PREFIJO."preguntas
                    WHERE idEtapa <=> ?
                    ORDER BY posicion
            ";
            return $this->fetchTodo($sql,[$idEtapa]);
        }

        public function liberarPosiciones($idEtapa){ // suma 100 a las posiciones de la etapa para que al reasignarlas una a una no choquen
            $sql = "UPDATE ".PREFIJO."preguntas SET posicion = posicion + 100
                    WHERE idEtapa = ?
            ";
            return $this->ejecutarCambio($sql, [$idEtapa]);
        }

        public function crearPregunta($preguntaCrear){
            $sql = "INSERT INTO ".PREFIJO."preguntas(idEtapa,posicion,texto_es,texto_en) VALUES(
                        ?,?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$preguntaCrear["idEtapa"],$preguntaCrear["posicion"],$preguntaCrear["texto_es"],$preguntaCrear["texto_en"]]);
        }

        public function editarPregunta($preguntaEditar){
            $sql = "UPDATE ".PREFIJO."preguntas SET
                        idEtapa= ?, posicion = ?,texto_es = ?, texto_en = ?
                        WHERE id = ? 
                    ";
            return $this->ejecutarCambio($sql, [$preguntaEditar["idEtapa"],$preguntaEditar["posicion"],$preguntaEditar["texto_es"],$preguntaEditar["texto_en"],$preguntaEditar["id"]]);
        }

        public function borrarPregunta($idPreguntaBorrar){
            $sql = "DELETE FROM ".PREFIJO."preguntas
                        WHERE id = ? 
                    ";
            return $this->ejecutarCambio($sql, [$idPreguntaBorrar]);
        }

    }
?>
