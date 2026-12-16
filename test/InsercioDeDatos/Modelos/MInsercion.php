<?php
    require_once 'Datos/conexion.php';

    class MInsercion extends Conexion {

        public $error = '';
        public $total = 0;

        public function hayDatos(){
            $sql = "SELECT id FROM etapas LIMIT 1";

            return $this->existe($sql);
        }

        private function insertarFilas($sql, $filas){
            foreach($filas as $fila){
                $res = $this->ejecutar($sql, $fila);

                if(!$res['ok']){
                    $this->error = $res['error'];
                    return false;
                }

                $this->total++;
            }

            return true;
        }

        public function insertarDatos(){
            require 'Datos/datosIniciales.php';

            $tablas = [
                ["INSERT INTO etapas (id, posicion, texto_es, texto_en) VALUES (?, ?, ?, ?)", $etapas],
                ["INSERT INTO categorias (id, codigo) VALUES (?, ?)", $categorias],
                ["INSERT INTO estados (id, codigo, idCategoria) VALUES (?, ?, ?)", $estados],
                ["INSERT INTO barreras (id, codigo) VALUES (?, ?)", $barreras],
                ["INSERT INTO preguntas (id, idEtapa, posicion, texto_es, texto_en) VALUES (?, ?, ?, ?, ?)", $preguntas],
                ["INSERT INTO respuestas (idPregunta, numRespuesta, texto_es, texto_en, idBarrera) VALUES (?, ?, ?, ?, ?)", $respuestas],
                ["INSERT INTO requerimientos (idPregunta, numRespuesta, idEstado) VALUES (?, ?, ?)", $requerimientos]
            ];

            $this->empezarTransaccion();

            foreach($tablas as $tabla){
                if(!$this->insertarFilas($tabla[0], $tabla[1])){
                    $this->deshacerTransaccion();
                    $this->total = 0;
                    return false;
                }
            }

            $this->confirmarTransaccion();

            return true;
        }

        public function vaciarDatos(){
            $borrar = [
                "DELETE FROM requerimientos",
                "DELETE FROM respuestas",
                "DELETE FROM partidas",
                "DELETE FROM preguntas",
                "DELETE FROM estados",
                "DELETE FROM barreras",
                "DELETE FROM etapas",
                "DELETE FROM categorias",
                "DELETE FROM usuarios_admin"
            ];

            $this->empezarTransaccion();

            foreach($borrar as $sql){
                $res = $this->ejecutar($sql);

                if(!$res['ok']){
                    $this->error = $res['error'];
                    $this->deshacerTransaccion();
                    return false;
                }
            }

            $this->confirmarTransaccion();

            $reiniciar = [
                "ALTER TABLE etapas AUTO_INCREMENT = 1",
                "ALTER TABLE categorias AUTO_INCREMENT = 1",
                "ALTER TABLE estados AUTO_INCREMENT = 1",
                "ALTER TABLE barreras AUTO_INCREMENT = 1",
                "ALTER TABLE preguntas AUTO_INCREMENT = 1",
                "ALTER TABLE partidas AUTO_INCREMENT = 1",
                "ALTER TABLE usuarios_admin AUTO_INCREMENT = 1"
            ];

            foreach($reiniciar as $sql){
                $res = $this->ejecutar($sql);

                if(!$res['ok']){
                    $this->error = $res['error'];
                    return false;
                }
            }

            return true;
        }
    }
?>
