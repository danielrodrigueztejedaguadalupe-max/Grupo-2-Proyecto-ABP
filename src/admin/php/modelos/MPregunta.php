<?php
    require_once __DIR__ . './MConexion.php';

    class MEtapa extends MConexion {

        public function consultarPreguntas(){
            $sql = "SELECT * FROM ".PREFIJO."preguntas";
            return $this->fetchTodo($sql);
        }

        public function crearPregunta($preguntaCrear){
            $sql = "INSERT INTO ".PREFIJO."preguntas(idEtapa,posicion,texto_es,texto_en) VALUES(
                        ?,?,?,?
                    )";
            return $this->fetchUno($sql, [$preguntaCrear["idEtapa"],$preguntaCrear["posicion"],$preguntaCrear["texto_es"],$preguntaCrear["texto_en"]]);
        }

        public function editarPregunta($preguntaEditar){
            $sql = "UPDATE ".PREFIJO."preguntas SET
                        idEtapa= ?, posicion = ?,texto_es = ?, texto_en = ?
                        WHERE id = ? 
                    ";
            return $this->fetchUno($sql, [$preguntaEditar["idEtapa"],$preguntaEditar["posicion"],$preguntaEditar["texto_es"],$preguntaEditar["texto_en"],$preguntaEditar["idPregunta"]]);
        }

        public function borrarPregunta($idPreguntaBorrar){
            $sql = "DELETE FROM ".PREFIJO."preguntas
                        WHERE id = ? 
                    ";
            return $this->fetchUno($sql, $idPreguntaBorrar);;
        }


    }
?>