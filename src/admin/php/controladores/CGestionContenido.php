<?php
    require_once __DIR__ . '/../modelos/MGestionContenido.php';

    class CGestionContenido {

        private $modelo;
        public function __construct(){
            $this->modelo = new MGestionContenido();
        }

        // Devuelve ok = true si el juego está en producción (produccion.txt contiene "1")
        public function comprobarJuego(){
            $estado = is_file(ARCHIVO_PRODUCCION) ? trim(file_get_contents(ARCHIVO_PRODUCCION)) : '0'; // file_get_contents devuelve texto, por eso se compara con '1' y no con 1
            return ['ok' => $estado === '1'];
        }

        public function comprobarAvisos(){ // devuelve la lista de elementos de cada aviso y si alguno impide poner en producción
            $avisos = $this->modelo->listarAvisos(); // $avisos tiene una lista por cada aviso; null si alguna consulta falla
            if($avisos === null)
                return ['ok' => false, 'mensaje' => 'No se pudo comprobar el contenido'];
            return ['ok' => true, 'avisos' => $avisos, 'hayErrores' => $this->hayAvisos($avisos)];
        }

        private function hayAvisos($avisos){ // true si alguna de las listas tiene al menos un elemento
            return array_sum(array_map('count', $avisos)) > 0; // count de cada lista y suma de todos
        }

        public function cambiarProduccion($datos){ // $datos trae "produccion" (true = encender, false = apagar); no se puede encender si hay algún aviso
            $produccion = !empty($datos['produccion']); // true si se pide encender
            if($produccion){ // apagar siempre se puede; encender solo si no hay ningún error
                $avisos = $this->modelo->listarAvisos(); // vuelve a comprobar el contenido por si alguien se ha saltado el botón
                if($avisos === null || $this->hayAvisos($avisos))
                    return ['ok' => false, 'mensaje' => 'Hay errores por corregir'];
            }
            if(file_put_contents(ARCHIVO_PRODUCCION, $produccion ? '1' : '0') === false)
                return ['ok' => false, 'mensaje' => 'No se pudo guardar el estado de producción'];
            return ['ok' => true, 'produccion' => $produccion];
        }

    }
?>
