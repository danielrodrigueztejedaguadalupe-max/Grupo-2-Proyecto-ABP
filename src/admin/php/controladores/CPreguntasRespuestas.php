<?php
    require_once __DIR__ . '/../modelos/MPregunta.php';
    require_once __DIR__ . '/../modelos/MRespuesta.php';
    require_once __DIR__ . '/../modelos/MEstados.php';
    require_once __DIR__ . '/../config/configuracion.php';
    class CPreguntasRespuestas {

        private $modeloPreguntas,$modeloRespuestas,$modeloEstados;
        public function __construct(){
            $this->modeloPreguntas = new MPregunta();
            $this->modeloRespuestas = new MRespuesta();
            $this->modeloEstados = new MEstados();
        }

        public function datosPreguntas(){
            return $this->modeloPreguntas->consultarPreguntas();
        }

        public function datosRespuestas(){
            return $this->modeloRespuestas->consultarRespuestas();
        }

        // Devuelve las preguntas de una etapa (idEtapa llega por GET), cada una con sus respuestas dentro
        public function datosPreguntasRespuestas(){
            $idEtapa = $_GET['idEtapa'] ?? 0;
            $preguntas = $this->modeloPreguntas->consultarPreguntasPorEtapa($idEtapa);
            $respuestas = $this->modeloRespuestas->consultarRespuestasPorEtapa($idEtapa);

            foreach($preguntas as $indice => $pregunta){
                $preguntas[$indice]['respuestas'] = [];
                foreach($respuestas as $respuesta)
                    if($respuesta['idPregunta'] == $pregunta['id'])
                        $preguntas[$indice]['respuestas'][] = $respuesta;
            }
            return $preguntas;
        }

        public function aplicarCambios($idsPreguntasBorrar = [], $preguntasEditar = [], $preguntasCrear = [], $respuestasEditar = [], $respuestasCrear = []){
/* QUÉ TRAE CADA ARRAY: EJEMPLOS

    idsPreguntasBorrar = [1,2,3...]; UNIDIMENSIONAL

    índices:           id, posicion,  texto_es,       texto_en
    preguntasEditar = [ 1,    1,   'titulo-español','title-english',]; BIDIMENSIONAL

    índices:           posicion,  texto_es,       texto_en
    preguntasCrear = [    1,   'titulo-español','title-english',]; BIDIMENSIONAL

    índices:            idPregunta, numRespuesta,    texto_es,          texto_en,      idBarrera     estados
    respuestasEditar = [    1,            1,      'titulo-español',  'title-english',      1     ,   [1,2,3]]; BIDIMENSIONAL, CON UNIDIMENSIONAL DENTRO
    
    índices:               texto_es,          texto_en,      idBarrera     estados
    respuestasCrear = [ 'titulo-español',  'title-english',      1     ,   [1,2,3]]; BIDIMENSIONAL(4), CON UNIDIMENSIONAL DENTRO
*/
            try{
                $this->modeloPreguntas->empezarTransaccion();
                    if(!empty($idsPreguntasBorrar))
                        foreach($idsPreguntasBorrar as $idPreguntaBorrar)
                            $this->modeloPreguntas->borrarPregunta($idPreguntaBorrar);
                    if(!empty($preguntasEditar))
                        foreach($preguntasEditar as $preguntaEditar)
                            $this->modeloPreguntas->editarPregunta($preguntaEditar);
                    if(!empty($preguntasCrear))
                        foreach($preguntasCrear as $preguntaCrear){
                            $this->modeloPreguntas->crearPregunta($preguntaCrear);
                            $idPreguntaCreada = $this->modeloPreguntas->ultimoIdInsertado();
                            //Crea 4 respuestas con el id de la pregunta recién creada, y números en bucle
                            for($numRespuesta = 1; $numRespuesta < 4; $numRespuesta++){
                                $this->modeloRespuestas->crearRespuesta($idPreguntaCreada,$numRespuesta,$respuestasCrear[$numRespuesta]);
                                //Al crear la respuesta, insertar estados, si tiene.
                                if(!empty($respuestasCrear[$numRespuesta]["estados"]))
                                    foreach($respuestaCrear["estados"] as $requerimiento)
                                        $this->modeloEstados->crearRequerimiento($idPreguntaCreada,$numRespuesta,$requerimiento);
                            }
                        }
                    if(!empty($respuestasEditar))
                        foreach($respuestasEditar as $respuestaEditar)
                            $this->modelo->editarRespuesta($respuestaEditar);
                $this->modeloPreguntas->confirmarTransaccion();
            }
            catch(PDOEXCEPTION $e){
                $this->modelo->deshacerTransaccion();
                throw $e;
            }
        }

    }
?>