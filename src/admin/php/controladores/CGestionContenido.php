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
            return ['ok' => $estado === 1];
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

        public function mensajesMantenimiento(){
            $mensajes = [];

            $sinTraducir = $this->modelo->contarSinTraducir();
            if($sinTraducir > 0)
                $mensajes[] = ['tipo' => 'traduccion', 'texto' => 'Queda contenido por traducir: '.$sinTraducir];

            $tablas = ['usuario_admin', 'etapas', 'categorias', 'estados', 'barreras', 'preguntas', 'respuestas', 'requerimientos'];
            foreach($tablas as $tabla){
                $total = $this->modelo->contarFilas($tabla);
                if($total === null)
                    $mensajes[] = ['tipo' => 'error', 'texto' => 'Error crítico: Tabla '.$tabla.' no encontrada'];
                else if($total === 0)
                    $mensajes[] = ['tipo' => 'error', 'texto' => 'Inserción fallida en la tabla '.$tabla.': no tiene datos'];
            }

            $respuestasVacias = $this->modelo->contarRespuestasVacias();
            if($respuestasVacias > 0)
                $mensajes[] = ['tipo' => 'error', 'texto' => 'Hay respuestas a las que les queda contenido por definir: '.$respuestasVacias];

            $preguntasSinRespuestas = $this->modelo->contarPreguntasSinRespuestas();
            if($preguntasSinRespuestas > 0)
                $mensajes[] = ['tipo' => 'error', 'texto' => 'Hay preguntas sin respuestas: '.$preguntasSinRespuestas];

            $etapasSinPreguntas = $this->modelo->contarEtapasSinPreguntas();
            if($etapasSinPreguntas > 0)
                $mensajes[] = ['tipo' => 'error', 'texto' => 'Hay etapas sin preguntas: '.$etapasSinPreguntas];

            $erroresClaves = $this->modelo->contarErroresClaves();
            if($erroresClaves > 0)
                $mensajes[] = ['tipo' => 'error', 'texto' => 'Hay errores de claves entre las tablas: '.$erroresClaves];

            if(!$mensajes)
                $mensajes[] = ['tipo' => 'correcto', 'texto' => 'Todos los procesos se han completado correctamente'];

            return ['ok' => true, 'mensajes' => $mensajes];
        }

    }
?>
