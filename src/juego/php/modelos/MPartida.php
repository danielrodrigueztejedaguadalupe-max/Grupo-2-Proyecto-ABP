<?php
    require_once __DIR__ . '/MConexion.php';

    class MPartida extends MConexion {

        public function obtenerCategorias(){
            $sql = "SELECT id, codigo FROM ".PREFIJO."categorias ORDER BY id";
            return $this->fetchTodo($sql);
        }

        public function obtenerEstadosCategoria($idCategoria){
            $sql = "SELECT id, codigo
                    FROM ".PREFIJO."estados
                    WHERE idCategoria = ?";
            return $this->fetchTodo($sql, [$idCategoria]);
        }

        // devuelve un estado con el codigo de su categoría
        public function obtenerEstado($idEstado){
            $sql = "SELECT estados.id AS idEstado, estados.idCategoria,
                           categorias.codigo AS categoria, estados.codigo
                    FROM ".PREFIJO."estados AS estados
                    INNER JOIN ".PREFIJO."categorias AS categorias ON estados.idCategoria = categorias.id
                    WHERE estados.id = ?";
            return $this->fetchUno($sql, [$idEstado]);
        }

        // cuenta las etapas, preguntas y respuestas que no tienen texto en inglés
        public function contarSinTraducir(){
            $sql = "SELECT
                        (SELECT COUNT(*) FROM ".PREFIJO."etapas WHERE texto_en IS NULL)
                      + (SELECT COUNT(*) FROM ".PREFIJO."preguntas WHERE texto_en IS NULL)
                      + (SELECT COUNT(*) FROM ".PREFIJO."respuestas
                         WHERE texto_es IS NOT NULL AND texto_en IS NULL)
                    AS total";
            $fila = $this->fetchUno($sql);
            return $fila['total'] ?? null; // null si ha fallado la consulta
        }

        public function obtenerEtapas(){
            $sql = "SELECT id, posicion, texto_es, texto_en
                    FROM ".PREFIJO."etapas
                    ORDER BY posicion";
            return $this->fetchTodo($sql);
        }

        public function obtenerPreguntas($idEtapa){
            $sql = "SELECT id, posicion, texto_es, texto_en
                    FROM ".PREFIJO."preguntas
                    WHERE idEtapa = ?
                    ORDER BY posicion";
            return $this->fetchTodo($sql, [$idEtapa]);
        }

        // las respuestas sin texto no salen; con LEFT JOIN salen también las que no tienen barrera
        public function obtenerRespuestas($idPregunta){
            $sql = "SELECT respuestas.numRespuesta, respuestas.texto_es, respuestas.texto_en, barreras.codigo AS barrera
                    FROM ".PREFIJO."respuestas AS respuestas
                    LEFT JOIN ".PREFIJO."barreras AS barreras ON respuestas.idBarrera = barreras.id
                    WHERE respuestas.idPregunta = ? AND respuestas.texto_es IS NOT NULL
                    ORDER BY respuestas.numRespuesta";
            return $this->fetchTodo($sql, [$idPregunta]);
        }

        public function obtenerRequerimientos($idPregunta, $numRespuesta){
            $sql = "SELECT requerimientos.idEstado, estados.idCategoria
                    FROM ".PREFIJO."requerimientos AS requerimientos
                    INNER JOIN ".PREFIJO."estados AS estados ON requerimientos.idEstado = estados.id
                    WHERE requerimientos.idPregunta = ? AND requerimientos.numRespuesta = ?";
            return $this->fetchTodo($sql, [$idPregunta, $numRespuesta]);
        }

        // devuelve las etapas, cada una con sus preguntas y cada pregunta con sus respuestas
        public function obtenerTodasLasPreguntas(){
            $etapas = $this->obtenerEtapas();
            $resultado = [];

            foreach($etapas as $etapa){
                $preguntas = $this->obtenerPreguntas($etapa['id']);

                foreach($preguntas as $i => $pregunta){
                    $preguntas[$i]['respuestas'] = $this->obtenerRespuestas($pregunta['id']);
                }

                $etapa['preguntas'] = $preguntas;
                $resultado[] = $etapa;
            }

            return $resultado;
        }

        public function obtenerPartidas(){
            $sql = "SELECT id, nombre, preguntasB, respuestasB, vida_es, vida_en, camino_es, camino_en
                    FROM ".PREFIJO."partidas
                    ORDER BY id DESC";
            return $this->fetchTodo($sql);
        }

        // vida y camino llegan ya como texto desde VResultados.js ("Etiqueta: valor; Etiqueta: valor")
        public function insertarPartida($partida){
            $sql = "INSERT INTO ".PREFIJO."partidas (nombre, preguntasB, respuestasB, vida_es, vida_en, camino_es, camino_en)
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            return $this->ejecutar($sql, [
                $partida['nombre'],
                $partida['preguntasB'],
                $partida['respuestasB'],
                $partida['vida_es'],
                $partida['vida_en'] ?? null,
                $partida['camino_es'],
                $partida['camino_en'] ?? null
            ]);
        }
    }
?>