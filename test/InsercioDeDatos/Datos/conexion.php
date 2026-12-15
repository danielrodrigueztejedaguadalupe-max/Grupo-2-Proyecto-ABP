<?php
    class Conexion {

        protected $conexion;

        public function __construct(){
            $datos = "mysql:host=".SERVIDOR.";dbname=".BBDD.";charset=utf8mb4"; 
            $this->conexion = new PDO($datos, USUARIO, PASSWORD);
            $this->conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        }

        public function empezarTransaccion(){ 
            return $this->conexion->beginTransaction(); 
        }

        public function confirmarTransaccion(){ 
            return $this->conexion->commit(); 
        }

        public function deshacerTransaccion(){ 
            return $this->conexion->rollBack(); 
        }

        // ejecuta cualquier consulta y devuelve si ha ido bien (ok), el error y el resultado
        // $params (los valores de los ? de la consulta, en orden)
        protected function ejecutar($sql, $params = []){
            try{

                if(!empty($params)){
                    $resultado = $this->conexion->prepare($sql);
                    $resultado->execute($params);
                }

                else $resultado = $this->conexion->query($sql);
                
                return [
                    'ok' => true,
                    'error' => '',
                    'codigo' => 0,
                    'resultado' => $resultado,
                ];

            }catch(PDOException $e){
                return [
                    'ok' => false,
                    'error' => $e->getMessage(),
                    'codigo' => $e->errorInfo[1] ?? $e->getCode(),
                    'resultado' => null,
                ];
            }
        }

        // SELECT: devuelve todas las filas (una lista vacía si no hay o si falla la consulta)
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

        // SELECT: devuelve una sola fila (null si no hay o si falla la consulta)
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

        // true si la consulta devuelve alguna fila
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
