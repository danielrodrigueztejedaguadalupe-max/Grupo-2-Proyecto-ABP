<?php
    require_once __DIR__ . '/../modelos/MPartida.php';

    class CPartida {
        public function progreso(){
            if(empty($_SESSION['vida'])){
                return [
                    'ok' => false,
                    'mensaje' => 'Primero hay que lanzar el dado'
                ];
            }

            if(empty($_GET['idEtapa'])){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha indicado la etapa'
                ];
            }

            $idEtapa = $_GET['idEtapa'];
            $vida = $_SESSION['vida'];

            $modelo = new MPartida();
            $etapa = $modelo->obtenerEtapa($idEtapa);

            if($etapa === null){
                return [
                    'ok' => false,
                    'mensaje' => 'La etapa no existe'
                ];
            }

            $idsVida = [];
            foreach($vida as $estado){
                $idsVida[] = $estado['idEstado'];
            }

            $preguntas = $modelo->obtenerPreguntas($idEtapa);
            $cRespBloq = 0;
            $cPregBloq = 0;

            foreach($preguntas as $i => $pregunta){
                $respuestas = $modelo->obtenerRespuestas($pregunta['id']);
                $bloqueadasPregunta = 0;

                foreach($respuestas as $j => $respuesta){
                    $requerimientos = $modelo->obtenerRequerimientos($pregunta['id'], $respuesta['numRespuesta']);

                    $bloqueada = false;

                    if(!empty($requerimientos)){
                        $bloqueada = true;

                        foreach($requerimientos as $requerimiento){
                            if(in_array($requerimiento['idEstado'], $idsVida)){
                                $bloqueada = false;
                            }
                        }
                    }

                    $respuestas[$j]['bloqueada'] = $bloqueada;
                    $respuestas[$j]['categoriaBloqueo'] = null;
                    $respuestas[$j]['valorBloqueo'] = null;

                    if($bloqueada){
                        $bloqueadasPregunta++;

                        foreach($vida as $estado){
                            if($estado['idCategoria'] == $requerimientos[0]['idCategoria']){
                                $respuestas[$j]['categoriaBloqueo'] = $estado['categoria'];
                                $respuestas[$j]['valorBloqueo'] = $estado['codigo'];
                            }
                        }
                    } else {
                        $respuestas[$j]['barrera'] = null;
                    }
                }

                $cRespBloq = $cRespBloq + $bloqueadasPregunta;

                if($bloqueadasPregunta > 0){
                    $cPregBloq++;
                }

                $preguntas[$i]['respuestas'] = $respuestas;
            }

            return [
                'ok' => true,
                'etapa' => $etapa,
                'totalEtapas' => $modelo->contarEtapas(),
                'preguntas' => $preguntas,
                'cRespBloq' => $cRespBloq,
                'cPregBloq' => $cPregBloq
            ];
        }

        // Devuelve las categorías con sus estados para que JavaScript
        // elija uno al azar de cada una (Math.random en modelo.js).
        // Respuesta: {"ok": true, "categorias": [
        //   {"id": 1, "codigo": "origen_cultural",
        //    "estados": [{"id": 1, "codigo": "desarrollado"}, ...]}, ...]}
        public function obtenerEstados(){
            $modelo = new MPartida();
            $categorias = $modelo->obtenerCategorias();

            if(empty($categorias)){
                return [
                    'ok' => false,
                    'mensaje' => 'No hay categorías en la base de datos'
                ];
            }

            // A cada categoría se le añaden sus estados
            foreach($categorias as $i => $categoria){
                $categorias[$i]['estados'] = $modelo->obtenerEstadosCategoria($categoria['id']);
            }

            return [
                'ok' => true,
                'categorias' => $categorias
            ];
        }

        // Cuántos textos faltan por traducir al inglés. Si es más de 0, el
        // administrador no puede poner el juego en producción.
        // Respuesta: {"ok": true, "sinTraducir": 3}
        public function contarSinTraducir(){
            $modelo = new MPartida();
            $sinTraducir = $modelo->contarSinTraducir();

            if($sinTraducir === null){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha podido comprobar el contenido sin traducir'
                ];
            }

            return [
                'ok' => true,
                'sinTraducir' => (int)$sinTraducir // MySQL lo devuelve como texto
            ];
        }

        // Dice si el juego está en producción: lee produccion.txt ("1" o "0").
        // Lo usan vida_generada.html y el interruptor del administrador.
        public function comprobarJuego(){
            if(trim(file_get_contents(ARCHIVO_PRODUCCION)) === '1'){
                return [
                    'ok' => true
                ];
            }

            return [
                'ok' => false,
                'mensaje' => 'El juego no está disponible'
            ];
        }

        // Guarda el nuevo estado del interruptor del administrador.
        // Recibe por POST {"produccion": true/false} y escribe "1" o "0"
        // en produccion.txt. Respuesta: {"ok": true, "produccion": true/false}
        // PENDIENTE: comprobar que el administrador ha iniciado sesión
        public function cambiarProduccion(){
            // Solo POST, para que no se pueda cambiar abriendo un enlace
            if($_SERVER['REQUEST_METHOD'] !== 'POST'){
                return [
                    'ok' => false,
                    'mensaje' => 'Hay que enviar los datos por POST'
                ];
            }

            // php://input es el JSON que envía el JavaScript
            $datos = json_decode(file_get_contents('php://input'), true);
            $produccion = $datos['produccion'] ?? null;

            if(!is_bool($produccion)){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha indicado el estado de producción'
                ];
            }

            if(file_put_contents(ARCHIVO_PRODUCCION, $produccion ? '1' : '0') === false){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha podido guardar el estado de producción'
                ];
            }

            return [
                'ok' => true,
                'produccion' => $produccion
            ];
        }
    }
?>
