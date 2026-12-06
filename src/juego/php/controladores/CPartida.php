<?php
    require_once 'Modelos/MPartida.php';

    class CPartida {
        public function lanzarDado(){
            $modelo = new MPartida();
            $categorias = $modelo->obtenerCategorias();

            if(empty($categorias)){
                return [
                    'ok' => false,
                    'mensaje' => 'No hay datos en la base de datos'
                ];
            }

            $vida = [];

            foreach($categorias as $categoria){
                $estados = $modelo->obtenerEstadosCategoria($categoria['id']);

                if(!empty($estados)){
                    $posicion = rand(0, count($estados) - 1);
                    $estado = $estados[$posicion];

                    $vida[] = [
                        'idEstado' => $estado['id'],
                        'codigo' => $estado['codigo'],
                        'idCategoria' => $categoria['id'],
                        'categoria' => $categoria['codigo']
                    ];
                }
            }

            $_SESSION['vida'] = $vida;

            return [
                'ok' => true,
                'vida' => $vida
            ];
        }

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
    }
?>


