<?php
    require_once __DIR__ . './MConexion.php';

    class MEtapa extends MConexion {

        public function crearPregunta($idEtapa,$posicion,$texto_es,$texto_en){
            $sql = "INSERT INTO ".PREFIJO."etapas(idEtapa,posicion,texto_es,texto_en) VALUES(
                        ?,?,?,?
                    )";
            return $this->fetchTodo($sql, [$idEtapa,$posicion,$texto_es,$texto_en]);
        }

        public function editarEtapas($posicion,$texto_es,$texto_en){
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE idEtapa = ? 
                    ";
            return $this->fetchTodo($sql, [$posicion,$texto_es,$texto_en]);
        }

        public function borrarEtapas($idsEtapas = []){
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