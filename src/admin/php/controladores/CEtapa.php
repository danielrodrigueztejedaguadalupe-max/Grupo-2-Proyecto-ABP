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
                    if(!empty($idsEtapasBorrar))
                        foreach($idsEtapasBorrar as $idEtapaBorrar)
                            $this->modelo->borrarEtapas($idEtapaBorrar);
                    if(!empty($idsEtapasBorrar))
                        foreach($etapasEditar as $etapaEditar)
                            $this->modelo->editarEtapas($etapaEditar);
                    if(!empty($idsEtapasBorrar))
                        foreach($etapasCrear as $etapaCrear)
                            $this->modelo->crearEtapas($etapaCrear);
                $this->modelo->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
                throw $e;
            }
        }

    }

?>