<?php

    require_once __DIR__ . '/../modelos/MEtapa.php';
    require_once __DIR__ . '/../config/configuracion.php';
    class CEtapa {

        private $modelo;
        public function __construct(){
            $this->modelo = new MEtapa();
        }

        public function datosEtapas(){
            return $this->modelo->consultarEtapas();
        }

        public function aplicarCambios($idsEtapasBorrar = [], $etapasEditar = [], $etapasCrear = []){
            $resultado = [];
            try{
                $this->modelo->empezarTransaccion();
                $resultado[] = $this->modelo->aplicarCambios($idsEtapasBorrar,$etapasEditar,$etapasCrear);
                $this->modelo->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
            }
            return $resultado;
        }

    }

?>