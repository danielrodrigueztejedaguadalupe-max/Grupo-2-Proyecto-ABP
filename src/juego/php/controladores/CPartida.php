<?php
    require_once __DIR__ . '/../modelos/MPartida.php';

    class CPartida {

        /* Obtener categorías con sus estados */
        public function obtenerEstados(){
            $modelo = new MPartida();
            $categorias = $modelo->obtenerCategorias();

            if(empty($categorias)){
                return [
                    'ok' => false,
                    'mensaje' => 'No hay categorías en la base de datos'
                ];
            }

            foreach($categorias as $i => $categoria){
                $categorias[$i]['estados'] = $modelo->obtenerEstadosCategoria($categoria['id']);
            }

            return [
                'ok' => true,
                'categorias' => $categorias
            ];
        }

        /* Contar contenido sin traducir */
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
                'sinTraducir' => (int)$sinTraducir
            ];
        }

        /* Comprobar si el juego está en producción */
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

        /* Cambiar estado de producción (solo POST) */
        public function cambiarProduccion(){
            if($_SERVER['REQUEST_METHOD'] !== 'POST'){
                return [
                    'ok' => false,
                    'mensaje' => 'Hay que enviar los datos por POST'
                ];
            }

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

        /* Obtener preguntas según los estados de la vida */
        public function obtenerPreguntas(){
            if(empty($_GET['estados'])){
                return ['ok' => false, 'mensaje' => 'Primero hay que lanzar el dado'];
            }

            $modelo = new MPartida();

            /* Reconstruir la vida a partir de los IDs de estado */
            $vida = [];
            $idsVida = [];
            foreach(explode(',', $_GET['estados']) as $id){
                $estado = $modelo->obtenerEstado($id);
                if($estado !== null){
                    $vida[] = $estado;
                    $idsVida[] = $estado['idEstado'];
                }
            }

            $etapas = $modelo->obtenerTodasLasPreguntas();

            /* Recorrer etapas/preguntas/respuestas y bloquear según requerimientos */
            $preguntasPlanas = [];
            $cRespBloq = 0;
            $cPregInclusionTotal = 0;
            $cRespuestas = 0; // Técnicamente podemos hacer un preguntas x 4 pero si ese 4 cambia, ya no es escalable

            foreach($etapas as $etapa){
                foreach($etapa['preguntas'] as $pregunta){
                    $bloqueadasPregunta = 0;

                    foreach($pregunta['respuestas'] as $j => $respuesta){
                        $cRespuestas++;
                        
                        $requerimientos = $modelo->obtenerRequerimientos($pregunta['id'], $respuesta['numRespuesta']);
                        $bloqueada = false;

                        if(!empty($requerimientos)){
                            $bloqueada = true;
                            foreach($requerimientos as $requerimiento){
                                if(in_array($requerimiento['idEstado'], $idsVida)){
                                    $bloqueada = false;
                                    break;
                                }
                            }
                        }

                        $pregunta['respuestas'][$j]['bloqueada'] = $bloqueada;
                        $pregunta['respuestas'][$j]['categoriaBloqueo'] = null;
                        $pregunta['respuestas'][$j]['valorBloqueo'] = null;

                        if($bloqueada){
                            $bloqueadasPregunta++;
                            foreach($vida as $estado){
                                if($estado['idCategoria'] == $requerimientos[0]['idCategoria']){
                                    $pregunta['respuestas'][$j]['categoriaBloqueo'] = $estado['categoria'];
                                    $pregunta['respuestas'][$j]['valorBloqueo'] = $estado['codigo'];
                                    break;
                                }
                            }
                        }
                    }

                    
                    $cRespBloq += $bloqueadasPregunta;
                    if($bloqueadasPregunta === 0) $cPregInclusionTotal++;

                    $preguntasPlanas[] = [
                        'id' => $pregunta['id'],
                        'texto_es' => $pregunta['texto_es'],
                        'texto_en' => $pregunta['texto_en'],
                        'respuestas' => $pregunta['respuestas'],
                        'etapa' => [
                            'id' => $etapa['id'],
                            'posicion' => $etapa['posicion'],
                            'texto_es' => $etapa['texto_es'],
                            'texto_en' => $etapa['texto_en'],
                        ],
                    ];
                }
            }

            return [
                'ok' => true,
                'preguntas' => $preguntasPlanas,
                'totalPreguntas' => count($preguntasPlanas),
                'cPregInclusionTotal' => $cPregInclusionTotal,
                'totalRespuestas' => $cRespuestas,
                'cRespBloq' => $cRespBloq
            ];
        }
    }
?>