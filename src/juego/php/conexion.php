<?php
    // Carga los datos de conexión (SERVIDOR, BBDD, USUARIO, PASSWORD y PREFIJO)
    require_once 'configuracion.php';

    // Clase base que conecta con la base de datos. Los modelos heredan de ella
    class Conexion {
        protected $conexion;

        // Al crear el objeto se conecta a la base de datos con PDO
        public function __construct(){
            $datos = "mysql:host=".SERVIDOR.";dbname=".BBDD.";charset=utf8mb4"; 
            $this->conexion = new PDO($datos, USUARIO, PASSWORD);
            // Hace que los errores de la base de datos lancen una excepción
            $this->conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        }

        // Empieza una transacción (varias consultas que se guardan todas o ninguna)
        public function empezarTransaccion(){ 
            return $this->conexion->beginTransaction(); 
        }

        // Guarda los cambios de la transacción
        public function confirmarTransaccion(){ 
            return $this->conexion->commit(); 
        }

        // Deshace los cambios de la transacción
        public function deshacerTransaccion(){ 
            return $this->conexion->rollBack(); 
        }

        // Ejecuta una consulta y devuelve si ha ido bien, el error y el resultado
        protected function ejecutar($sql, $params = []){
            try{
                // Si hay parámetros se usa una consulta preparada (con ?)
                if(!empty($params)){
                    $resultado = $this->conexion->prepare($sql);
                    $resultado->execute($params);
                }

                // Si no hay parámetros se ejecuta la consulta directamente
                else $resultado = $this->conexion->query($sql);
                
                return [
                    'ok' => true,
                    'error' => '',
                    'codigo' => 0,
                    'resultado' => $resultado,
                ];

            }catch(PDOException $e){
                // Si falla, se devuelve el mensaje y el código del error
                return [
                    'ok' => false,
                    'error' => $e->getMessage(),
                    'codigo' => $e->errorInfo[1] ?? $e->getCode(),
                    'resultado' => null,
                ];
            }
        }

        // Devuelve todas las filas de una consulta en un array
        protected function fetchTodo($sql, $params = []){

            $res = $this->ejecutar($sql, $params);

            if(!$res['ok']){
                return [];
            }

            $lista = [];

            while($fila = $res['resultado']->fetch(PDO::FETCH_ASSOC)){
                $lista[] = $fila;
            }

            return $lista;
        }

        // Devuelve solo una fila, o null si no hay ninguna
        protected function fetchUno($sql, $params = []){

            $res = $this->ejecutar($sql, $params);

            if(!$res['ok']) {
               return null; 
            }

            $fila = $res['resultado']->fetch(PDO::FETCH_ASSOC);

            if($fila === false){
                return null;
            }
            return $fila;
        }

        // Devuelve true si la consulta encuentra al menos una fila
        protected function existe($sql, $params = []){

            $res = $this->ejecutar($sql, $params);

            if(!$res['ok']){
                return false;
            }

            $fila = $res['resultado']->fetch(PDO::FETCH_ASSOC);
            
            return $fila !== false;
        }
    }
?>