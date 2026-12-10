<?php
    require_once __DIR__ . '/../modelos/MPregunta.php';
    require_once __DIR__ . '/../modelos/MRespuesta.php';
    require_once __DIR__ . '/../config/configuracion.php';
    class CPreguntasRespuestas {

        private $modeloPreguntas,$modeloRespuestas;
        public function __construct(){
            $this->modeloPreguntas = new MPregunta();
            $this->modeloRespuestas = new MRespuesta();
        }

        public function datosPreguntas(){
            return $this->modeloPreguntas->consultarPreguntas();
        }

        public function datosRespuestas($idPregunta){
            return this->modeloRespuestas->consultarRespuestas($idPregunta);
        }

        public function aplicarCambios($idsPreguntasBorrar = [], $preguntasEditar = [], $preguntasCrear = [], $respuestasEditar = []){
            try{
                $this->modelo->empezarTransaccion();
                    if(!empty($idsPreguntasBorrar))
                        foreach($idsPreguntasBorrar as $idPreguntaBorrar){
                            $this->modeloPreguntas->borrarPregunta($idPreguntaBorrar);
                            for($numRespuestaBorrar = 1; $numRespuestaBorrar < 4; $numRespuestaBorrar++)
                                $this->modeloRespuestas->borrarRespuesta($numRespuestaBorrar,$idPreguntaBorrar);
                        }
                    if(!empty($preguntasEditar))
                        foreach($preguntasEditar as $preguntaEditar)
                            $this->modeloPreguntas->editarPregunta($preguntaEditar);
                    if(!empty($preguntasCrear))
                        foreach($preguntasCrear as $preguntaCrear){
                            $this->modeloPreguntas->crearPregunta($preguntaCrear);
                            //no, coger el último id insertado, continuar trabajando en ello
                            for($respuestaCrear = 1; $respuestaCrear < 4; $respuestaCrear++)//esta variable no se usa, puesto que se crean 4 respuestas vacías
                                $this->modeloRespuestas->crearRespuesta($preguntaCrear,$respuestaCrear);
                        }
                    if(!empty($respuestasEditar))
                        foreach($respuestasEditar as $numrespuestaEditar)
                            $this->modelo->editarRespuesta($numrespuestaEditar);
                $this->modelo->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
                throw $e;
            }
        }

    }
?>