<?php
    require_once __DIR__ . './MConexion.php';

    class MEstados extends MConexion {

        // Usado por el controlador de Estados
        public function consultarEstados(){
            $sql = "SELECT estados.id,estados.codigo AS codigoEstado,estados.idCategoria,categorias.codigo AS codigoCategoria
                    FROM ".PREFIJO."estados AS estados
                    LEFT JOIN ".PREFIJO."categorias AS categorias ON estados.id = categorias.id
            ";
            return $this->fetchTodo($sql);
        }
        // Usado por el controlador de Estados
        public function consultarRequerimientos(){
            $sql = "SELECT requerimientos.idPregunta,requerimientos.numRespuesta,requerimientos.idEstado
                    FROM ".PREFIJO."requerimientos AS requerimientos
                    INNER JOIN ".PREFIJO."respuestas AS respuestas 
                    ON (requerimientos.idPregunta = respuestas.idPregunta AND requerimientos.numRespuesta = respuestas.numRespuesta)
            ";
            return $this->fetchTodo($sql);
        }
        // Usado por el controlador de Preguntas y Respuestas
        public function crearRequerimientos($idPregunta,$numRespuesta,$idEstado){
            $sql = "INSERT INTO ".PREFIJO."requerimientos VALUES(
                    ?,?,?
            )";
            return $this->fetchUno($sql,[$idPregunta,$numRespuesta,$idEstado]);
        }

    }
?>