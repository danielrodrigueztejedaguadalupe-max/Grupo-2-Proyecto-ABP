<?php
    require_once 'conexion.php';

    // Modelo con las consultas del juego. Hereda la conexión de la clase Conexion
    class MPartida extends Conexion {

        // Devuelve todas las categorías (origen cultural, idioma, religión...)
        public function obtenerCategorias(){
            $sql = "SELECT id, codigo FROM ".PREFIJO."categorias ORDER BY id";

            return $this->fetchTodo($sql);
        }

        // Devuelve los estados que tiene una categoría
        public function obtenerEstadosCategoria($idCategoria){
            $sql = "SELECT id, codigo
                    FROM ".PREFIJO."estados
                    WHERE idCategoria = ?";

            return $this->fetchTodo($sql, [$idCategoria]);
        }

        // Devuelve una etapa por su id, o null si no existe
        public function obtenerEtapa($idEtapa){
            $sql = "SELECT id, texto_es FROM ".PREFIJO."etapas WHERE id = ?";

            return $this->fetchUno($sql, [$idEtapa]);
        }

        // Devuelve cuántas etapas hay en total
        public function contarEtapas(){
            $sql = "SELECT COUNT(*) AS total FROM ".PREFIJO."etapas";

            $fila = $this->fetchUno($sql);

            return $fila['total'];
        }

        // Devuelve las preguntas de una etapa ordenadas por su posición
        public function obtenerPreguntas($idEtapa){
            $sql = "SELECT id, posicion, texto_es
                    FROM ".PREFIJO."preguntas
                    WHERE idEtapa = ?
                    ORDER BY posicion";

            return $this->fetchTodo($sql, [$idEtapa]);
        }

        // Devuelve las respuestas de una pregunta con el nombre de su barrera (si tiene)
        // AS respuestas y AS barreras sirven para no tener que escribir el prefijo en el resto de la consulta
        public function obtenerRespuestas($idPregunta){
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, barreras.codigo AS barrera
                    FROM ".PREFIJO."respuestas AS respuestas
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    WHERE respuestas.idPregunta = ?
                    ORDER BY respuestas.numRespuesta";

            return $this->fetchTodo($sql, [$idPregunta]);
        }

        // Devuelve los estados que hacen falta para poder elegir una respuesta, con su categoría
        public function obtenerRequerimientos($idPregunta, $numRespuesta){
            $sql = "SELECT requerimientos.idEstado, estados.idCategoria
                    FROM ".PREFIJO."requerimientos AS requerimientos
                    INNER JOIN ".PREFIJO."estados AS estados ON requerimientos.idEstado = estados.id
                    WHERE requerimientos.idPregunta = ? AND requerimientos.numRespuesta = ?";

            return $this->fetchTodo($sql, [$idPregunta, $numRespuesta]);
        }
    }
?>