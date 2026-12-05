<?php
    define('SERVIDOR', 'localhost');
    define('BBDD', 'JuegoDelDado');
    define('USUARIO', 'root');
    define('PASSWORD', '');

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