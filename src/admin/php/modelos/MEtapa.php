<?php
    require_once __DIR__ . '/../conexion.php';
    class MEtapa extends Conexion {

        /*
            Cada vez que se cree, borre o modifique algo en etapas, se irán
            acumulando "órdenes/peticiones" que se mandan a este controlador
            
        */

        public function crearEtapa($etapas = []){
           /* Qué contendría el array:
            * $etapas[0] = [7,"texto etapa numero 7","text of milestone number 7"]
            * $etapas[1] = [8,"texto etapa numero 8","text of milestone number 8"]
            * $etapas[2] = [9,"texto etapa numero 9","text of milestone number 9"]
            */
            $sql = "INSERT INTO ".PREFIJO."etapas(posicion,texto_es,texto_en) VALUES(
                        ?,?,?
                    )";
            $operaciones = [];
            // Ejecuta la consulta por cada etapa creada (el array etapas es rellenado en js)
            foreach($etapas as $etapa){
                $operaciones[] = $this->fetchTodo($sql, [$etapa["posicion"],$etapa["texto_es"],$etapa["texto_en"]]);
            }
            return $operaciones;
        }

        public function editarEtapas($etapas = []){
            // $etapas es un array bidimensional de etapa(s). Cada etapa tiene a su vez sus id, posiciones y textos
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE idEtapa = ? 
                    ";
            $operaciones = [];
            foreach($etapas as $etapa){
                $operaciones[] = $this->fetchTodo($sql, [$etapa["posicion"],$etapa["texto_es"],$etapa["texto_en"],$etapa["idEtapa"]]);
            }
            return $operaciones;
        }

        public function borrarEtapas($idsEtapa = []){
            // Cada vez que le des a borrar, se añade un idEtapa al array
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE idEtapa = ? 
                    ";
            $operaciones = [];
            foreach($idsEtapas as $idEtapa){
                $operaciones[] = $this->fetchTodo($sql, $idEtapa);
            }
            return $operaciones;
        }

    }
?>