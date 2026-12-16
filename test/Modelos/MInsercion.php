<?php
    require_once 'Datos/conexion.php';
    

    class MInsercion extends Conexion {

        public $error = '';
        public $total = 0; // filas insertadas, se muestra en el mensaje final

        // con mirar una sola etapa basta, porque los datos se insertan todos a la vez
        public function hayDatos(){
            $sql = "SELECT id FROM etapas LIMIT 1";

            return $this->existe($sql);
        }

        // ejecuta el mismo INSERT con cada fila y para en la primera que falle
        // $sql (el INSERT con los ?), $filas (una lista por fila, con los valores en el orden de los ?)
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

        // inserta todos los datos de datosIniciales.php; si una fila falla no se guarda ninguna
        public function insertarDatos(){
            require 'Datos/datosIniciales.php';

            // cada elemento es el INSERT de una tabla y sus filas; las tablas con clave foránea van después de la que apuntan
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

        public function haySuperAdmin(){
            $sql = "SELECT id FROM usuarios_admin WHERE usuario = ?";

            return $this->existe($sql, [ADMIN_TEST]);
        }

        // tipo 's' es superadmin; la contraseña se guarda con hash porque el login de admin la comprueba con password_verify
        public function insertarSuperAdmin(){
            $sql = "INSERT INTO usuarios_admin (usuario, password, tipo) VALUES (?, ?, ?)";
            $res = $this->ejecutar($sql, [ADMIN_TEST, password_hash(PASSWORD_ADMIN_TEST, PASSWORD_BCRYPT), 's']);

            $this->error = $res['error'];
            return $res['ok'];
        }

        // borra las filas de todas las tablas, también las partidas y los administradores
        public function vaciarDatos(){
            $borrar = [ // al revés que al insertar: primero las que dependen de otras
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

            // los ids vuelven a empezar en 1; va fuera de la transacción porque ALTER TABLE no se puede deshacer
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