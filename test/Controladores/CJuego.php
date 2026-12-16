<?php
    require_once 'Modelos/MEstados.php';
    require_once 'Modelos/MPreguntas.php';
    require_once 'Modelos/MInsercion.php';

    class CJuego {

        public $vista; // nombre del archivo de la vista que carga index.php
        public $mensaje; // aviso que se muestra en la vista, vacío si no hay ninguno

        public function __construct(){
            $this->vista = 'VInicio';
            $this->mensaje = '';
        }

        // las etapas rellenan el select de la página de inicio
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

        // devuelve la etapa elegida y sus preguntas, cada una con sus respuestas dentro
        // idEtapa llega por GET desde el formulario de inicio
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

        // devuelve true o false, y con eso la vista pinta el mensaje de correcto o de error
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

        // va aparte de insertarDatos para poder crearlo aunque los datos ya estén insertados
        public function insertarSuperAdmin(){
            $this->vista = 'VInsercion';

            $modelo = new MInsercion();

            if($modelo->haySuperAdmin()){
                $this->mensaje = 'El superadmin '.ADMIN_TEST.' ya está insertado';
                return false;
            }

            if($modelo->insertarSuperAdmin()){
                $this->mensaje = 'Superadmin '.ADMIN_TEST.' insertado correctamente';
                return true;
            }

            $this->mensaje = 'Error al insertar el superadmin: '.$modelo->error;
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