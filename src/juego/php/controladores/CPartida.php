<?php
    require_once __DIR__ . '/../modelos/MPartida.php';

    class CPartida {

        // devuelve las categorías, cada una con sus estados dentro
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

        public function comprobarJuego(){
            if(is_file(ARCHIVO_PRODUCCION) && trim(file_get_contents(ARCHIVO_PRODUCCION)) === '1'){ // si el archivo no existe cuenta como apagado
                return [
                    'ok' => true
                ];
            }

            return [
                'ok' => false,
                'mensaje' => 'El juego no está disponible'
            ];
        }

        // pone o quita el juego de producción; produccion llega por POST en JSON (true o false)
        public function cambiarProduccion(){
            if($_SERVER['REQUEST_METHOD'] !== 'POST'){
                return [
                    'ok' => false,
                    'mensaje' => 'Hay que enviar los datos por POST'
                ];
            }

            $datos = json_decode(file_get_contents('php://input'), true); // php://input es el cuerpo de la petición; el JSON no llega en $_POST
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

        // devuelve todas las preguntas con sus respuestas, marcando las bloqueadas para esta vida
        // estados llega por GET con los ids de la vida separados por comas ("2,5,8...")
        public function obtenerPreguntas(){
            if(empty($_GET['estados'])){
                return ['ok' => false, 'mensaje' => 'Primero hay que lanzar el dado'];
            }

            $modelo = new MPartida();

            // busca cada estado en la BD para saber también su categoría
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

            // las preguntas salen en una sola lista, cada una con los datos de su etapa dentro
            $preguntasPlanas = [];
            $cRespBloq = 0; // contador de respuestas bloqueadas
            $cPregInclusionTotal = 0; // contador de preguntas sin ninguna respuesta bloqueada
            $cRespuestas = 0; // Técnicamente podemos hacer un preguntas x 4 pero si ese 4 cambia, ya no es escalable

            foreach($etapas as $etapa){
                foreach($etapa['preguntas'] as $pregunta){
                    $bloqueadasPregunta = 0;

                    foreach($pregunta['respuestas'] as $j => $respuesta){
                        $cRespuestas++;
                        
                        $requerimientos = $modelo->obtenerRequerimientos($pregunta['id'], $respuesta['numRespuesta']);
                        $bloqueada = false;

                        // sin requerimientos la respuesta es para todos; si los tiene, basta con que la vida tenga uno de ellos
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

                        if($bloqueada){ // guarda qué estado de la vida ha causado el bloqueo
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

        public function obtenerPartidas(){
            $modelo = new MPartida();

            return [
                'ok' => true,
                'partidas' => $modelo->obtenerPartidas()
            ];
        }

        // guarda una partida terminada; los datos llegan por POST en JSON
        // estadisticas es [preguntas, respuestas] bloqueadas; vida y camino son [español, inglés]
        public function guardarPartida(){
            if($_SERVER['REQUEST_METHOD'] !== 'POST'){
                return [
                    'ok' => false,
                    'mensaje' => 'Hay que enviar los datos por POST'
                ];
            }

            $partida = json_decode(file_get_contents('php://input'), true);

            if(empty($partida['nombre']) || !isset($partida['estadisticas'][0], $partida['estadisticas'][1]) || empty($partida['vida'][0]) || empty($partida['camino'][0])){
                return [
                    'ok' => false,
                    'mensaje' => 'Faltan datos de la partida'
                ];
            }

            $modelo = new MPartida();
            $res = $modelo->insertarPartida([
                'nombre' => $partida['nombre'],
                'preguntasB' => $partida['estadisticas'][0],
                'respuestasB' => $partida['estadisticas'][1],
                'vida_es' => rtrim($partida['vida'][0], ';'), // los textos llegan con un ";" al final que sobra
                'vida_en' => rtrim($partida['vida'][1], ';'),
                'camino_es' => rtrim($partida['camino'][0], ';'),
                'camino_en' => rtrim($partida['camino'][1], ';')
            ]);

            if(!$res['ok']){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha podido guardar la partida'
                ];
            }

            return [
                'ok' => true
            ];
        }
    }
?>