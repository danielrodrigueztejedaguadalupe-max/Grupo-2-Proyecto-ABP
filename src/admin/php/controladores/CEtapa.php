<?php

    require_once __DIR__ . '/../modelos/MEtapa.php';
    class CEtapa {

        private $modelo;
        public function __construct(){
            $this->modelo = new MEtapa();
        }

        public function datosEtapas(){
            return $this->modelo->consultarEtapas();
        }

        // $datos trae tres listas (cualquiera puede faltar):
        //   idsEtapasBorrar = [1,2,3...]
        //   etapasEditar    = [ ['id'=>1,'posicion'=>1,'texto_es'=>'...','texto_en'=>'...'], ... ]
        //   etapasCrear     = [ ['posicion'=>1,'texto_es'=>'...','texto_en'=>'...'], ... ]
        public function aplicarCambios($datos){
            try{
                $this->modelo->empezarTransaccion(); // abre la transacción
                    $this->modelo->liberarPosiciones(); // aparta todas las posiciones antes de editar porque sino entra en conflicto
                    foreach(($datos['idsEtapasBorrar'] ?? []) as $idEtapaBorrar)
                        $this->modelo->borrarEtapa($idEtapaBorrar);
                    foreach(($datos['etapasEditar'] ?? []) as $etapaEditar)
                        $this->modelo->editarEtapa($etapaEditar);
                    foreach(($datos['etapasCrear'] ?? []) as $etapaCrear)
                        $this->modelo->crearEtapa($etapaCrear);
                $this->modelo->confirmarTransaccion();
                if(file_put_contents(ARCHIVO_PRODUCCION, '0') === false) // al cambiar el contenido el juego sale de producción hasta que se compruebe en inicio que no hay errores
                    error_log('No se pudo quitar el juego de producción');
                return ['ok' => true];
            }
            catch(PDOException $e){
                $this->modelo->deshacerTransaccion();
                error_log($e->getMessage());
                return ['ok' => false, 'mensaje' => 'No se pudieron aplicar los cambios'];
            }
        }

    }

?>
