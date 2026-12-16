<?php
    require_once __DIR__ . '/MConexion.php';

    class MEstados extends MConexion {

        // Usado por el controlador de Estados
        public function consultarEstados(){
            $sql = "SELECT estados.id,estados.codigo AS codigoEstado,estados.idCategoria,categorias.codigo AS codigoCategoria
                    FROM ".PREFIJO."estados AS estados
                    LEFT JOIN ".PREFIJO."categorias AS categorias ON estados.idCategoria = categorias.id
                    ORDER BY estados.idCategoria, estados.id
            ";
            return $this->fetchTodo($sql);
        }

        // Usado por el controlador de Preguntas y Respuestas (solo los de las preguntas de una etapa)
        public function consultarRequerimientosPorEtapa($idEtapa){ // con null devuelve los del backlog
            $sql = "SELECT requerimientos.idPregunta,requerimientos.numRespuesta,requerimientos.idEstado
                    FROM ".PREFIJO."requerimientos AS requerimientos
                    INNER JOIN ".PREFIJO."preguntas AS preguntas ON requerimientos.idPregunta = preguntas.id
                    WHERE preguntas.idEtapa <=> ?
            ";
            return $this->fetchTodo($sql,[$idEtapa]);
        }
        
        // Usado por el controlador de Preguntas y Respuestas
        public function crearRequerimientos($idPregunta,$numRespuesta,$idEstado){
            $sql = "INSERT INTO ".PREFIJO."requerimientos VALUES(
                    ?,?,?
            )";
            return $this->ejecutarCambio($sql,[$idPregunta,$numRespuesta,$idEstado]);
        }

        // Usado por el controlador de Preguntas y Respuestas: borra todos los estados de una respuesta (para volver a insertar los marcados)
        public function borrarRequerimientos($idPregunta,$numRespuesta){
            $sql = "DELETE FROM ".PREFIJO."requerimientos
                    WHERE idPregunta = ? AND numRespuesta = ?
            ";
            return $this->ejecutarCambio($sql,[$idPregunta,$numRespuesta]);
        }

        public function borrarRequerimientosPregunta($idPregunta){ // borra los estados de todas las respuestas de una pregunta, se usa al eliminarla por completo
            $sql = "DELETE FROM ".PREFIJO."requerimientos
                    WHERE idPregunta = ?
            ";
            return $this->ejecutarCambio($sql,[$idPregunta]);
        }

    }
?>
