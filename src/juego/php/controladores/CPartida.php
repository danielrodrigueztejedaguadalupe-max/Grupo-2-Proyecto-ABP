<?php
    require_once 'Modelos/MPartida.php';

    class CPartida {
        // Devuelve todas las categorías con sus estados, para que el cliente pueda lanzar el dado
        public function traerEstados(){
            $modelo = new MPartida();
            $categorias = $modelo->obtenerCategorias();

            if(empty($categorias)){
                return [
                    'ok' => false,
                    'mensaje' => 'No hay datos en la base de datos'
                ];
            }

            // Mete los estados dentro de su categoría
            foreach($categorias as $i => $categoria){
                $categorias[$i]['estados'] = $modelo->obtenerEstadosCategoria($categoria['id']);
            }

            return [
                'ok' => true,
                'categorias' => $categorias
            ];
        }

        // Devuelve la etapa con sus preguntas, sus respuestas y los requerimientos de cada respuesta
        // El cliente es el que decide qué respuestas están bloqueadas con la vida que le ha salido en el dado
        public function progreso(){
            // La etapa llega por la URL (?idEtapa=...)
            if(empty($_GET['idEtapa'])){
                return [
                    'ok' => false,
                    'mensaje' => 'No se ha indicado la etapa'
                ];
            }

            $idEtapa = $_GET['idEtapa'];

            $modelo = new MPartida();
            $etapa = $modelo->obtenerEtapa($idEtapa);

            if($etapa === null){
                return [
                    'ok' => false,
                    'mensaje' => 'La etapa no existe'
                ];
            }

            $preguntas = $modelo->obtenerPreguntas($idEtapa);

            foreach($preguntas as $i => $pregunta){
                $respuestas = $modelo->obtenerRespuestas($pregunta['id']);

                // Mete en cada respuesta los estados que hacen falta para poder elegirla
                foreach($respuestas as $j => $respuesta){
                    $respuestas[$j]['requerimientos'] = $modelo->obtenerRequerimientos($pregunta['id'], $respuesta['numRespuesta']);
                }

                // Mete las respuestas dentro de su pregunta
                $preguntas[$i]['respuestas'] = $respuestas;
            }

            return [
                'ok' => true,
                'etapa' => $etapa,
                'totalEtapas' => $modelo->contarEtapas(),
                'preguntas' => $preguntas
            ];
        }

        // Dice si el juego está disponible según PRODUCCION en configuracion.php
        public function comprobarJuego(){
            if(PRODUCCION){
                return [
                    'ok' => true
                ];
            }

            return [
                'ok' => false,
                'mensaje' => 'El juego no está disponible'
            ];
        }
    }
?>


