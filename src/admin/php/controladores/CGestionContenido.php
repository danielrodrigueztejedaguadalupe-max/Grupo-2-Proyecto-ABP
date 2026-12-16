<?php
    require_once __DIR__ . '/../modelos/MGestionContenido.php';

    class CGestionContenido {

        private $modelo;
        public function __construct(){
            $this->modelo = new MGestionContenido();
        }

        // Devuelve ok = true si el juego está en producción (produccion.txt contiene "1")
        public function comprobarJuego(){
            $estado = is_file(ARCHIVO_PRODUCCION) ? trim(file_get_contents(ARCHIVO_PRODUCCION)) : '0';
            return ['ok' => $estado === '1'];
        }

        public function contarSinTraducir(){
            $sinTraducir = $this->modelo->contarSinTraducir();
            if($sinTraducir === null)
                return ['ok' => false, 'mensaje' => 'No se pudo comprobar el contenido sin traducir'];
            return ['ok' => true, 'sinTraducir' => $sinTraducir];
        }

        // $datos trae "produccion" (true = encender, false = apagar); no se puede encender si queda contenido sin traducir
        public function cambiarProduccion($datos){
            $produccion = !empty($datos['produccion']);
            if($produccion && $this->modelo->contarSinTraducir() !== 0)
                return ['ok' => false, 'mensaje' => 'Queda contenido sin traducir'];
            if(file_put_contents(ARCHIVO_PRODUCCION, $produccion ? '1' : '0') === false)
                return ['ok' => false, 'mensaje' => 'No se pudo guardar el estado de producción'];
            return ['ok' => true, 'produccion' => $produccion];
        }

    }
?>
