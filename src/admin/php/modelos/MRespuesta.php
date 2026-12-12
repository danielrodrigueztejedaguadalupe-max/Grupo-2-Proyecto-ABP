<?php
    require_once __DIR__ . '/MConexion.php';

    class MRespuesta extends MConexion {

        // Usado por el controlador de Preguntas y Respuestas (solo las de las preguntas de una etapa)
        public function consultarRespuestasPorEtapa($idEtapa){
            $sql = "SELECT respuestas.idPregunta, respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en, barreras.id as idBarrera, barreras.codigo as codigo
                    FROM ".PREFIJO."respuestas AS respuestas
                    INNER JOIN ".PREFIJO."preguntas AS preguntas ON respuestas.idPregunta = preguntas.id
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    WHERE preguntas.idEtapa = ?
                    ORDER BY respuestas.idPregunta, respuestas.numRespuesta";
            return $this->fetchTodo($sql,[$idEtapa]);
        }

        // idBarrera llega vacío ("") cuando la respuesta no tiene barrera, y en la BD tiene que guardarse como NULL
        public function crearRespuesta($idPregunta,$numRespuesta,$respuestaCrear){
            $sql = "INSERT INTO ".PREFIJO."respuestas(idPregunta,numRespuesta,texto_es,texto_en,idBarrera) VALUES(
                        ?,?,?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$idPregunta,$numRespuesta,$respuestaCrear["texto_es"],$respuestaCrear["texto_en"],$respuestaCrear["idBarrera"] ?: null]);
        }

        public function editarRespuesta($respuestaEditar){
            $sql = "UPDATE ".PREFIJO."respuestas SET
                        texto_es = ?, texto_en = ?, idBarrera = ?
                        WHERE idPregunta = ? and numRespuesta = ? 
                    ";
            return $this->ejecutarCambio($sql, [$respuestaEditar["texto_es"],$respuestaEditar["texto_en"],$respuestaEditar["idBarrera"] ?: null,
                                        $respuestaEditar["idPregunta"],$respuestaEditar["numRespuesta"]]);
        }

    }
?>
