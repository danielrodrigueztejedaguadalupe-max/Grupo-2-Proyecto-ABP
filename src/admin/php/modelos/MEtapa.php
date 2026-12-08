<?php
    require_once __DIR__ . './MConexion.php';

    class MEtapa extends MConexion {

        /*
            Al mover por lo menos una etapa, se pone en cola una orden de update
            que se ejecutará al darle al botón "aplicar cambios".
            Cada vez que modifiques una, se añaden sus nuevos datos, incluyendo su id,
            al array que se le mande a este modelo, que ejecutará la orden tantas veces
            como veces hayas movido/cambiado texto.

            Al crear por lo menos una etapa, también se pone en cola una orden de insertar, 
            que insertará nuevas etapas en bucle. Para que sepa cuando tomar los datos, podríamos ponerle 
            un botón de "ok" para terminar de rellenar una nueva etapa, 
            y así acumule sus datos en el array etapas.
            
            Con borrar sería como modificar, exactamente igual.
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