<?php

    require_once __DIR__ . '/../modelos/MBarrera.php';
    class CBarreras {

        private $modelo;
        public function __construct(){
            $this->modelo = new MBarrera();
        }

        public function datosBarreras(){
            return $this->modelo->consultarBarreras();
        }

    }

?>
