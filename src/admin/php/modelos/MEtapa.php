<?php
    require_once __DIR__ . '/MConexion.php';
    require_once __DIR__ . '/../config/configuracion.php';
    class MEtapa extends MConexion {

        public function consultarEtapas(){
            $sql = "SELECT * FROM ".PREFIJO."etapas";
            return $this->fetchTodo($sql);
        }

        public function crearEtapa($etapaCrear){
            $sql = "INSERT INTO ".PREFIJO."etapas(posicion,texto_es,texto_en) VALUES(
                        ?,?,?
                    )";
            return $this->fetchUno($sql, [$etapaCrear["posicion"],$etapaCrear["texto_es"],$etapaCrear["texto_en"]]);
        }

        public function editarEtapa($etapaEditar){
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE id = ? 
                    ";
            return $this->fetchUno($sql, [$etapaEditar["posicion"],$etapaEditar["texto_es"],$etapaEditar["texto_en"],$etapaEditar["idEtapa"]]);
        }

        public function borrarEtapas($idsEtapa){
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE id = ? 
                    ";
            return $this->fetchUno($sql, $idEtapa);
        }

    }
?>