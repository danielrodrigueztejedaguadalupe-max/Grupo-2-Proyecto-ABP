<?php
    require_once 'Modelos/MEstados.php';
    require_once 'Modelos/MPreguntas.php';
    require_once 'Modelos/MInsercion.php';

    class CJuego {

        public $vista;
        public $mensaje;

        public function __construct(){
            $this->vista = 'VInicio';
            $this->mensaje = '';
        }

        public function inicio(){
            $this->vista = 'VInicio';

            $modelo = new MPreguntas();

            return $modelo->obtenerEtapas();
        }

        public function traerEstados(){
            $this->vista = 'VEstados';

            $modelo = new MEstados();
            $estados = $modelo->obtenerEstados();

            if(empty($estados)){
                $this->mensaje = 'No hay estados en la base de datos';
            }

            return $estados;
        }

        public function preguntasRespuestas(){
            $this->vista = 'VPreguntas';

            if(empty($_GET['idEtapa'])){
                $this->mensaje = 'No se ha elegido ninguna etapa';
                return [];
            }

            $idEtapa = $_GET['idEtapa'];

            $modelo = new MPreguntas();
            $etapa = $modelo->obtenerEtapa($idEtapa);

            if($etapa === null){
                $this->mensaje = 'La etapa no existe';
                return [];
            }

            $preguntas = $modelo->obtenerPreguntas($idEtapa);

            if(empty($preguntas)){
                $this->mensaje = 'Esta etapa no tiene preguntas';
            }

            foreach($preguntas as $i => $pregunta){
                $preguntas[$i]['respuestas'] = $modelo->obtenerRespuestas($pregunta['id']);
            }

            return [
                'etapa' => $etapa,
                'preguntas' => $preguntas
            ];
        }

        public function insertarDatos(){
            $this->vista = 'VInsercion';

            $modelo = new MInsercion();

            if($modelo->hayDatos()){
                $this->mensaje = 'Los datos ya están insertados. Vacía las tablas antes de volver a insertar';
                return false;
            }

            if($modelo->insertarDatos()){
                $this->mensaje = 'Datos insertados correctamente: '.$modelo->total.' filas';
                return true;
            }

            $this->mensaje = 'Error al insertar los datos: '.$modelo->error;
            return false;
        }

        public function vaciarDatos(){
            $this->vista = 'VInsercion';

            $modelo = new MInsercion();

            if($modelo->vaciarDatos()){
                $this->mensaje = 'Tablas vaciadas correctamente';
                return true;
            }

            $this->mensaje = 'Error al vaciar las tablas: '.$modelo->error;
            return false;
        }
    }
?>
