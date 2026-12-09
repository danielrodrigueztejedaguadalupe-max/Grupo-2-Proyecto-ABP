<?php
    require_once __DIR__ . './MConexion.php';

    class MEtapa extends MConexion {

        public function consultarPreguntas(){
            $sql = "SELECT * FROM ".PREFIJO."etapas";
            return $this->fetchTodo($sql);
        }

        public function crearPregunta($etapaCrear){
            $sql = "INSERT INTO ".PREFIJO."etapas(posicion,texto_es,texto_en) VALUES(
                        ?,?,?
                    )";
            return $this->fetchTodo($sql, [$etapaCrear["posicion"],$etapaCrear["texto_es"],$etapaCrear["texto_en"]]);
        }

        public function editarPregunta($etapaEditar){
            $sql = "UPDATE ".PREFIJO."preguntas SET
                        idEtapa= ?, posicion = ?,texto_es = ?, texto_en = ?
                        WHERE idPregunta = ? 
                    ";
            return $this->fetchTodo($sql, [$etapaEditar["posicion"],$etapaEditar["texto_es"],$etapaEditar["texto_en"],$etapaEditar["idEtapa"]]);
        }

        public function borrarPregunta($idsEtapas){
            // Cada vez que le des a borrar, se añade un idEtapa al array
            $sql = "DELETE FROM ".PREFIJO."etapas
                        WHERE idEtapa = ? 
                    ";
            $borrados = [];
            foreach($idsEtapas as $idEtapa){
                $borrados[] = $this->fetchUno($sql, $idEtapa);
            }
            return $borrados;
        }


        public function aplicarCambios($idsEtapasBorrar,$etapasEditar,$etapasCrear){
            try{
                $this->empezarTransaccion();
                    foreach($idsEtapasBorrar as $idEtapaBorrar){
                        $this->borrarEtapas($idEtapaBorrar);
                    }
                    foreach($etapasEditar as $etapaEditar){
                        $this->editarEtapas($etapaEditar);
                    }
                    foreach($etapasCrear as $etapaCrear){
                        $this->crearEtapas($etapaCrear);
                    }
                $this->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->deshacerTransaccion();
                throw $e;
            }
            
        }

    }
?>