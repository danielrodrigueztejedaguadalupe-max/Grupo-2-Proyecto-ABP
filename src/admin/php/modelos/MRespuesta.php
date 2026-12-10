<?php
    require_once __DIR__ . './MConexion.php';

    class MRespuesta extends MConexion {

        public function consultarRespuestas(){
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en, barreras.id as idBarrera, barreras.codigo as codigo
                    FROM ".PREFIJO."respuestas AS respuestas
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    ORDER BY respuestas.numRespuesta";
            return $this->fetchTodo($sql);
        }

        public function crearRespuesta($idPregunta,$numRespuesta,$respuestaCrear){
            $sql = "INSERT INTO ".PREFIJO."respuestas(idPregunta,numRespuesta,texto_es,texto_en,idBarrera) VALUES(
                        ?,?,?,?
                    )";
            return $this->fetchUno($sql, [$idPregunta,$numRespuesta,$respuestaCrear["texto_es"],$respuestaCrear["texto_en"],$respuestaCrear["idBarrera"]]);
        }

        public function editarRespuesta($respuestaEditar){
            $sql = "UPDATE ".PREFIJO."respuestas SET
                        idPregunta= ?, numRespuesta = ?, texto_es = ?, texto_en = ?, idBarrera = ?
                        WHERE idPregunta = ? and numRespuesta = ? 
                    ";
            return $this->fetchUno($sql, [$respuestaEditar["idPregunta"],$respuestaEditar["numRespuesta"],$respuestaEditar["texto_es"],$respuestaEditar["texto_en"],$respuestaEditar["idBarrera"],$respuestaEditar["numRespuesta"],$respuestaEditar["idPregunta"]]);
        }

    }
?>