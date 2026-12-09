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
            return $this->fetchTodo($sql, [$etapaCrear["posicion"],$etapaCrear["texto_es"],$etapaCrear["texto_en"]]);
        }

        public function editarEtapa($etapaEditar){
            $sql = "UPDATE ".PREFIJO."etapas SET
                        posicion = ?,texto_es = ?, texto_en = ?
                        WHERE idEtapa = ? 
                    ";
            return $this->fetchTodo($sql, [$etapaEditar["posicion"],$etapaEditar["texto_es"],$etapaEditar["texto_en"],$etapaEditar["idEtapa"]]);
        }

        public function borrarEtapas($idsEtapas){
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE idEtapa = ? 
                    ";
            $borrados = [];
            foreach($idsEtapas as $idEtapa){
                $borrados[] = $this->fetchUno($sql, $idEtapa);
            }
            return $borrados;
        }


        public function aplicarCambios($idsEtapasBorrar = [],$etapasEditar = [],$etapasCrear = []){
            $operaciones = [];
            if(!empty($idsEtapasBorrar))
                foreach($idsEtapasBorrar as $idEtapaBorrar)
                    $operaciones[] = $this->borrarEtapas($idEtapaBorrar);
        
            if(!empty($etapasEditar))
                foreach($etapasEditar as $etapaEditar)
                    $operaciones[] = $this->editarEtapas($etapaEditar);
            
            if(!empty($etapasCrear))
                foreach($etapasCrear as $etapaCrear)
                    $operaciones[] = $this->crearEtapas($etapaCrear);
            return $operaciones;
        }
    }
?>