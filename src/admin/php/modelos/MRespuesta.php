<?php
    require_once __DIR__ . '/MConexion.php';

    class MRespuesta extends MConexion {

        // Usado por el controlador de Preguntas y Respuestas (solo las de las preguntas de una etapa)
        public function consultarRespuestasPorEtapa($idEtapa){ // con null devuelve las del backlog
            $sql = "SELECT respuestas.idPregunta, respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en, barreras.id as idBarrera, barreras.codigo as codigo
                    FROM ".PREFIJO."respuestas AS respuestas
                    INNER JOIN ".PREFIJO."preguntas AS preguntas ON respuestas.idPregunta = preguntas.id
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    WHERE preguntas.idEtapa <=> ?
                    ORDER BY respuestas.idPregunta, respuestas.numRespuesta";
            return $this->fetchTodo($sql,[$idEtapa]);
        }

        private function textoONull($texto){ // un texto vacío se guarda como NULL en la BD
            $texto = trim($texto ?? ""); // quita los espacios sobrantes y trata el null como texto vacío
            return $texto === "" ? null : $texto; // vacío devuelve null, si no devuelve el texto
        }

        // idBarrera llega vacío ("") cuando la respuesta no tiene barrera, y en la BD tiene que guardarse como NULL
        public function crearRespuesta($idPregunta,$numRespuesta,$respuestaCrear){
            $sql = "INSERT INTO ".PREFIJO."respuestas(idPregunta,numRespuesta,texto_es,texto_en,idBarrera) VALUES(
                        ?,?,?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$idPregunta,$numRespuesta,$this->textoONull($respuestaCrear["texto_es"]),$this->textoONull($respuestaCrear["texto_en"]),$respuestaCrear["idBarrera"] ?: null]);
        }

        public function editarRespuesta($respuestaEditar){
            $sql = "UPDATE ".PREFIJO."respuestas SET
                        texto_es = ?, texto_en = ?, idBarrera = ?
                        WHERE idPregunta = ? and numRespuesta = ?
                    ";
            return $this->ejecutarCambio($sql, [$this->textoONull($respuestaEditar["texto_es"]),$this->textoONull($respuestaEditar["texto_en"]),$respuestaEditar["idBarrera"] ?: null,
                                        $respuestaEditar["idPregunta"],$respuestaEditar["numRespuesta"]]);
        }

        public function borrarRespuestasPregunta($idPregunta){ // borra todas las respuestas de una pregunta, se usa al eliminarla por completo
            $sql = "DELETE FROM ".PREFIJO."respuestas
                        WHERE idPregunta = ?
                    ";
            return $this->ejecutarCambio($sql, [$idPregunta]);
        }

    }
?>
