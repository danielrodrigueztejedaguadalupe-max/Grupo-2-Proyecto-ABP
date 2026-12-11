<?php

    require_once __DIR__ . '/../modelos/MEstados.php';
    require_once __DIR__ . '/../config/configuracion.php';
    class CEtapa {

        private $modelo;
        public function __construct(){
            $this->modelo = new MEstados();
        }

        public function datosEstados(){
            return $this->modelo->consultarEstados();
        }

        public function datosRequerimientos(){
            return $this->modelo->consultarRequerimientos();
        }

    }

?>