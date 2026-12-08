<?php
    require_once __DIR__ . '/../conexion.php';
    class MEtapa extends Conexion {

        public function crearEtapa($texto_es,$texto_en){
            $sql = "INSERT INTO ".PREFIJO."etapas(texto_es,texto_en) VALUES(
                        ?,?
                    )";

            return $this->fetchTodo($sql, [$texto_es,$texto_en]);
        }

        public function editarEtapas($etapas = []){
            // $etapas es un array bidimensional de etapa(s). Cada etapa tiene a su vez sus id, posiciones y textos
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE idEtapa = ? 
                    ";
            $operaciones = [];
            foreach($etapas as $etapa){
                $operaciones[] = $this->fetchTodo($sql, $etapa = []);
            }
            return $operaciones;
        }

        public function borrarEtapas($idEtapa){
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE idEtapa = ? 
                    ";
            $operaciones = [];
            foreach($etapas as $etapa){
                $operaciones[] = $this->fetchTodo($sql, $idEtapa);
            }
            return $operaciones;
        }

    }
?>