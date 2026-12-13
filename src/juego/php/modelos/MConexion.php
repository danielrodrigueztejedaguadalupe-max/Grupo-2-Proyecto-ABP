<?php
    require_once __DIR__ . '/../config/configuracion.php';

    class MConexion {

        /* Conexión PDO */
        protected $conexion;

        /* Constructor: crear conexión */
        public function __construct(){
            $datos = "mysql:host=".SERVIDOR.";dbname=".BBDD.";charset=utf8mb4"; 
            $this->conexion = new PDO($datos, USUARIO, PASSWORD);
            $this->conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        }

        /* Gestión de transacciones */
        public function empezarTransaccion(){ 
            return $this->conexion->beginTransaction(); 
        }

        public function confirmarTransaccion(){ 
            return $this->conexion->commit(); 
        }

        public function deshacerTransaccion(){ 
            return $this->conexion->rollBack(); 
        }

        /* Ejecutar SQL (con o sin parámetros) */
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

        /* Obtener todas las filas */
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

        /* Obtener una fila */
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

        /* Comprobar si existe una fila */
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