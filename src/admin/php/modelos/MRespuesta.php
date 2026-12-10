<?php
    require_once __DIR__ . './MConexion.php';

    class MRespuesta extends MConexion {

        public function consultarRespuesta($idPregunta,$numRespuesta){
            $sql = "SELECT * FROM ".PREFIJO."respuestas";
            return $this->fetchTodo($sql);
        }

        public function crearRespuesta($idPregunta,$respuestaCrear){
            $sql = "INSERT INTO ".PREFIJO."respuestas(idPregunta,num,texto_es,texto_en) VALUES(
                        ?,?,?,?
                    )";
            return $this->fetchUno($sql, [$idPregunta,$respuestaCrear["num"],$respuestaCrear[""],$respuestaCrear[""]]);
        }

        public function editarRespuesta($idPregunta,$preguntaEditar){
            $sql = "UPDATE ".PREFIJO."respuestas SET
                        idPregunta= ?, numRespuesta = ?, texto_es = ?, texto_en = ?
                        WHERE idPregunta = ? and numRespuesta = ? 
                    ";
            return $this->fetchUno($sql, []);
        }

        public function borrarRespuesta($idPregunta,$idPreguntaBorrar){
            $sql = "DELETE FROM ".PREFIJO."respuestas
                        WHERE idPregunta = ? and numRespuesta = ? 
                    ";
            return $this->fetchUno($sql, []);;
        }

    }
?>