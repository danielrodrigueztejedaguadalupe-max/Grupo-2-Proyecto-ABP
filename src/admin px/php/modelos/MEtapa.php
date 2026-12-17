<?php
    require_once __DIR__ . '/MConexion.php';

    class MEtapa extends MConexion {

        public function consultarEtapas(){
            $sql = "SELECT * FROM ".PREFIJO."etapas
                    ORDER BY posicion
            ";
            return $this->fetchTodo($sql);
        }

        public function crearEtapa($etapaCrear){
            $sql = "INSERT INTO ".PREFIJO."etapas(posicion,texto_es,texto_en) VALUES(
                        ?,?,?
                    )";
            return $this->ejecutarCambio($sql, [$etapaCrear["posicion"],$etapaCrear["texto_es"],$etapaCrear["texto_en"]]);
        }

        public function liberarPosiciones(){
            $sql = "UPDATE ".PREFIJO."etapas SET posicion = posicion + 100"; // suma a todas las posiciones para que ninguna choque
            return $this->ejecutarCambio($sql); // lo ejecuta y devuelve cuántas filas ha tocado
        }

        public function editarEtapa($etapaEditar){
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE id = ? 
                    ";
            return $this->ejecutarCambio($sql, [$etapaEditar["posicion"],$etapaEditar["texto_es"],$etapaEditar["texto_en"],$etapaEditar["id"]]);
        }

        public function borrarEtapa($idEtapa){
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE id = ? 
                    ";
            return $this->ejecutarCambio($sql, [$idEtapa]);
        }

    }
?>
