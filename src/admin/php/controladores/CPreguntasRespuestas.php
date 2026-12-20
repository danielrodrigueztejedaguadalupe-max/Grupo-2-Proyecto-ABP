<?php
    require_once __DIR__ . '/../modelos/MPregunta.php';
    require_once __DIR__ . '/../modelos/MRespuesta.php';
    require_once __DIR__ . '/../modelos/MEstados.php';
    class CPreguntasRespuestas {

        private $modeloPreguntas,$modeloRespuestas,$modeloEstados;
        public function __construct(){
            $this->modeloPreguntas = new MPregunta();
            $this->modeloRespuestas = new MRespuesta();
            $this->modeloEstados = new MEstados();
        }

        // Devuelve las preguntas de una etapa (idEtapa llega por GET), cada una con sus respuestas dentro
        public function datosPreguntasRespuestas(){
            return $this->montarPreguntas($_GET['idEtapa'] ?? 0);
        }

        public function datosBacklog(){ // devuelve las preguntas sin etapa, con la misma forma que las de una etapa
            return $this->montarPreguntas(null); // null es sin etapa
        }

        private function montarPreguntas($idEtapa){ // une preguntas, respuestas y estados de una etapa, o del backlog si es null
            $preguntas = $this->modeloPreguntas->consultarPreguntasPorEtapa($idEtapa);
            $respuestas = $this->modeloRespuestas->consultarRespuestasPorEtapa($idEtapa);
            $requerimientos = $this->modeloEstados->consultarRequerimientosPorEtapa($idEtapa);

            foreach($preguntas as $indice => $pregunta){
                $preguntas[$indice]['respuestas'] = [];
                foreach($respuestas as $respuesta)
                    if($respuesta['idPregunta'] == $pregunta['id']){
                        // ids de los estados que pide esta respuesta (los filtros marcados)
                        $respuesta['estados'] = [];
                        foreach($requerimientos as $requerimiento)
                            if($requerimiento['idPregunta'] == $respuesta['idPregunta'] && $requerimiento['numRespuesta'] == $respuesta['numRespuesta'])
                                $respuesta['estados'][] = (int)$requerimiento['idEstado'];
                        $preguntas[$indice]['respuestas'][] = $respuesta;
                    }
            }
            return $preguntas;
        }

        public function aplicarCambios($datos){
/* QUÉ TRAE $datos (cualquier lista puede faltar): EJEMPLOS

    idEtapa = 1; la etapa que se está modificando

    idsPreguntasBorrar = [1,2,3...]; UNIDIMENSIONAL

    preguntasEditar = [ ['id'=>1,'idEtapa'=>1,'posicion'=>1,'texto_es'=>'titulo-español','texto_en'=>'title-english'], ... ]

    preguntasCrear = [ [
        'idEtapa'=>1,'posicion'=>1,'texto_es'=>'titulo-español','texto_en'=>'title-english',
        'respuestas'=>[ ['texto_es'=>'...','texto_en'=>'...','idBarrera'=>1,'estados'=>[1,2,3]], ... ]  // sus respuestas, en orden: la primera es la 1
    ], ... ]

    respuestasEditar = [ ['idPregunta'=>1,'numRespuesta'=>1,'texto_es'=>'...','texto_en'=>'...','idBarrera'=>1,'estados'=>[1,2,3]], ... ]
*/
            $idEtapa = $datos['idEtapa'] ?? 0; // etapa que se está modificando
            $idsPreguntasBorrar = $datos['idsPreguntasBorrar'] ?? [];
            $preguntasEditar = $datos['preguntasEditar'] ?? [];
            $preguntasCrear = $datos['preguntasCrear'] ?? [];
            $respuestasEditar = $datos['respuestasEditar'] ?? [];

            try{
                $this->modeloPreguntas->empezarTransaccion(); // los tres modelos comparten conexión, así que la transacción vale para todos
                
                    foreach($idsPreguntasBorrar as $idPreguntaBorrar)
                        $this->modeloPreguntas->borrarPregunta($idPreguntaBorrar); // las respuestas y sus requerimientos se borran solos por ON DELETE CASCADE

                    $this->modeloPreguntas->liberarPosiciones($idEtapa); // aparta las posiciones de la etapa antes de editar porque si no entran en conflicto
                    
                    foreach($preguntasEditar as $preguntaEditar)
                        $this->modeloPreguntas->editarPregunta($preguntaEditar);
                    
                    foreach($preguntasCrear as $preguntaCrear){
                        $this->modeloPreguntas->crearPregunta($preguntaCrear);
                        $idPreguntaCreada = $this->modeloPreguntas->ultimoIdInsertado();
                        //Crea las respuestas con el id de la pregunta recién creada, numeradas desde 1
                        foreach($preguntaCrear['respuestas'] as $indice => $respuestaCrear){
                            $numRespuesta = $indice + 1;
                            $this->modeloRespuestas->crearRespuesta($idPreguntaCreada,$numRespuesta,$respuestaCrear);
                            //Al crear la respuesta, insertar estados, si tiene.
                            foreach(($respuestaCrear['estados'] ?? []) as $idEstado)
                                $this->modeloEstados->crearRequerimientos($idPreguntaCreada,$numRespuesta,$idEstado);
                        }
                    }
                    
                    foreach($respuestasEditar as $respuestaEditar){
                        $this->modeloRespuestas->editarRespuesta($respuestaEditar);
                        //Los estados se borran todos y se vuelven a insertar los marcados
                        $this->modeloEstados->borrarRequerimientos($respuestaEditar['idPregunta'],$respuestaEditar['numRespuesta']);
                        foreach(($respuestaEditar['estados'] ?? []) as $idEstado)
                            $this->modeloEstados->crearRequerimientos($respuestaEditar['idPregunta'],$respuestaEditar['numRespuesta'],$idEstado);
                    }
                
                    $this->modeloPreguntas->confirmarTransaccion();
                if(file_put_contents(ARCHIVO_PRODUCCION, '0') === false) // al cambiar el contenido el juego sale de producción hasta que se compruebe en inicio que no hay errores
                    error_log('No se pudo quitar el juego de producción');
                return ['ok' => true];
            }
            catch(PDOException $e){
                $this->modeloPreguntas->deshacerTransaccion();
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudieron aplicar los cambios'];
            }
        }

    }
?>
