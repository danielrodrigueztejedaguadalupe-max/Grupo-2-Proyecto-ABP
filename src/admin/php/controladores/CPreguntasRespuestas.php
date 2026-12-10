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

        public function datosPreguntasRespuestas(){
            $retorno = [];
            $retorno[] = $this->modelo->consultarPreguntas();
            $retorno[] = this->modeloRespuestas->consultarRespuestas();
            return $retorno;
        }

        public function aplicarCambios($ = [], $ = [], $ = [], $ = [], $ = [], $ = []){
            try{
                $this->modelo->empezarTransaccion();
                    if(!empty($))
                        foreach($ as $){
                            $this->modelo->borrar($);

                        }
                    if(!empty($))
                        foreach($ as $)
                            $this->modelo->editar($);
                    if(!empty($))
                        foreach($ as $)
                            $this->modelo->crear($);
                $this->modelo->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
                throw $e;
            }
        }

    }
?>