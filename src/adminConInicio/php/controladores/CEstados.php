<?php

    require_once __DIR__ . '/../modelos/MEstados.php';
    class CEstados {

        private $modelo;
        public function __construct(){
            $this->modelo = new MEstados();
        }

        public function datosEstados(){
            return $this->modelo->consultarEstados();
        }

    }

?>
