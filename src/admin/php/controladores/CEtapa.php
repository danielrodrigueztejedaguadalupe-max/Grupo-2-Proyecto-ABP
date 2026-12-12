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
            try{
                $this->modelo->empezarTransaccion();
                    if(!empty($idsEtapasBorrar))
                        foreach($idsEtapasBorrar as $idEtapaBorrar)
                            $this->modelo->borrarEtapa($idEtapaBorrar);
                    if(!empty($etapasEditar))
                        foreach($etapasEditar as $etapaEditar)
                            $this->modelo->editarEtapa($etapaEditar);
                    if(!empty($etapasCrear))
                        foreach($etapasCrear as $etapaCrear)
                            $this->modelo->crearEtapa($etapaCrear);
                $this->modelo->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
                throw $e;
            }
        }

    }

?>