<?php
    require_once __DIR__ . '/../config/configuracion.php';

    class MConexion {

        protected $conexion;
        private static $conexionCompartida = null; // una única conexión para todos los modelos, así comparten la misma transacción

        public function __construct(){
            if(self::$conexionCompartida === null){ // solo se conecta la primera vez
                $datos = "mysql:host=".SERVIDOR.";dbname=".BBDD.";charset=utf8mb4"; 
                self::$conexionCompartida = new PDO($datos, USUARIO, PASSWORD);
                self::$conexionCompartida->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            }
            $this->conexion = self::$conexionCompartida;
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

        public function ultimoIdInsertado() {
            return $this->conexion->lastInsertId();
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

        // INSERT, UPDATE y DELETE: devuelve cuántas filas ha tocado y, si falla, lanza la excepción para que el controlador deshaga la transacción
        protected function ejecutarCambio($sql, $params = []){

            $res = $this->ejecutar($sql, $params);

            if(!$res['ok']){
                throw new PDOException($res['error']);
            }

            return $res['resultado']->rowCount();
        }
    }
?>
