<?php
    require_once 'Datos/conexion.php';

    class MInstalacion extends Conexion {

        public $error = '';

        public function existenTablas(){
            $sql = "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?";

            return $this->existe($sql, [BBDD, PREFIJO.'etapas']);
        }

        public function crearTablas(){
            $p = PREFIJO;

            $tablas = [
                "CREATE TABLE {$p}usuario_admin(
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    usuario VARCHAR(40) NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    tipo CHAR(1) NOT NULL CHECK (tipo IN ('a','s')),
                    CONSTRAINT pk_id_usuarios_admin PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}etapas(
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    texto_es VARCHAR(150) NOT NULL,
                    texto_en VARCHAR(150) NULL,
                    CONSTRAINT pk_id_etapas PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}categorias(
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(20) NOT NULL,
                    CONSTRAINT pk_id_categoria PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}preguntas (
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    idEtapa TINYINT UNSIGNED NULL,
                    posicion TINYINT UNSIGNED NULL,
                    texto_es VARCHAR(255) NOT NULL,
                    texto_en VARCHAR(255) NULL,
                    CONSTRAINT pk_id_preguntas PRIMARY KEY (id),
                    CONSTRAINT {$p}fk_id_etapa FOREIGN KEY (idEtapa) REFERENCES {$p}etapas(id)
                    ON DELETE SET NULL ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}estados (
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(20) NOT NULL,
                    idCategoria TINYINT UNSIGNED NOT NULL,
                    CONSTRAINT pk_id_estados PRIMARY KEY (id),
                    CONSTRAINT {$p}fk_id_categoria FOREIGN KEY (idCategoria) REFERENCES {$p}categorias (id)
                    ON DELETE RESTRICT ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}barreras (
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(20) NOT NULL,
                    CONSTRAINT pk_id_barrera PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}respuestas (
                    idPregunta TINYINT UNSIGNED NOT NULL,
                    numRespuesta TINYINT UNSIGNED NOT NULL,
                    texto_es VARCHAR(255) NULL DEFAULT NULL,
                    texto_en VARCHAR(255) NULL DEFAULT NULL,
                    idBarrera TINYINT UNSIGNED NULL DEFAULT NULL,
                    CONSTRAINT pk_respuestas PRIMARY KEY (idPregunta, numRespuesta),
                    CONSTRAINT {$p}fk_preguntas FOREIGN KEY (idPregunta) REFERENCES {$p}preguntas(id)
                    ON DELETE CASCADE ON UPDATE CASCADE,
                    CONSTRAINT {$p}fk_barreras FOREIGN KEY (idBarrera) REFERENCES {$p}barreras(id)
                    ON DELETE SET NULL ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}requerimientos (
                    idPregunta TINYINT UNSIGNED NOT NULL,
                    numRespuesta TINYINT UNSIGNED NOT NULL,
                    idEstado TINYINT UNSIGNED NOT NULL,
                    CONSTRAINT pk_requerimientos PRIMARY KEY (idPregunta, numRespuesta, idEstado),
                    CONSTRAINT {$p}fk_respuestas FOREIGN KEY (idPregunta, numRespuesta) REFERENCES {$p}respuestas(idPregunta, numRespuesta)
                    ON DELETE CASCADE ON UPDATE CASCADE,
                    CONSTRAINT {$p}fk_estados FOREIGN KEY (idEstado) REFERENCES {$p}estados(id)
                    ON DELETE CASCADE ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}partida(
                    id SMALLINT NOT NULL AUTO_INCREMENT,
                    nombre VARCHAR(30) NOT NULL,
                    preguntaB TINYINT UNSIGNED NOT NULL,
                    respuestaB TINYINT UNSIGNED NOT NULL,
                    vida_es VARCHAR(255) NOT NULL,
                    vida_en VARCHAR(255) NULL,
                    camino_es VARCHAR(65535) NOT NULL,
                    camino_en VARCHAR(65535) NULL,
                    CONSTRAINT pk_id_partida PRIMARY KEY(id)
                )"
            ];

            foreach($tablas as $sql){
                $res = $this->ejecutar($sql);

                if(!$res['ok']){
                    $this->error = $res['error'];
                    $this->borrarTablas();
                    return false;
                }
            }

            return true;
        }

        public function borrarTablas(){
            $p = PREFIJO;

            $tablas = ['partida', 'requerimientos', 'respuestas', 'estados', 'preguntas', 'barreras', 'categorias', 'etapas', 'usuario_admin'];

            foreach($tablas as $tabla){
                $this->ejecutar("DROP TABLE IF EXISTS {$p}{$tabla}");
            }
        }

        public function existeAdmin($admin){
            $p = PREFIJO;

            $sql = "SELECT id FROM {$p}usuario_admin WHERE usuario = ?";

            return $this->existe($sql, [$admin]);
        }

        private function insertarFilas($sql, $filas){
            foreach($filas as $fila){
                $res = $this->ejecutar($sql, $fila);

                if(!$res['ok']){
                    $this->error = $res['error'];
                    return false;
                }
            }

            return true;
        }

        public function instalarDatos($admin, $password, $tipo){
            require 'Datos/datosIniciales.php';

            $p = PREFIJO;

            $usuarios = [
                [$admin, password_hash($password, PASSWORD_DEFAULT), $tipo]
            ];

            $tablas = [
                ["INSERT INTO {$p}usuario_admin (usuario, password, tipo) VALUES (?, ?, ?)", $usuarios],
                ["INSERT INTO {$p}etapas (texto_es, texto_en) VALUES (?, ?)", $etapas],
                ["INSERT INTO {$p}categorias (codigo) VALUES (?)", $categorias],
                ["INSERT INTO {$p}estados (codigo, idCategoria) VALUES (?, ?)", $estados],
                ["INSERT INTO {$p}barreras (codigo) VALUES (?)", $barreras],
                ["INSERT INTO {$p}preguntas (idEtapa, posicion, texto_es, texto_en) VALUES (?, ?, ?, ?)", $preguntas],
                ["INSERT INTO {$p}respuestas (idPregunta, numRespuesta, texto_es, texto_en, idBarrera) VALUES (?, ?, ?, ?, ?)", $respuestas],
                ["INSERT INTO {$p}requerimientos (idPregunta, numRespuesta, idEstado) VALUES (?, ?, ?)", $requerimientos]
            ];

            $this->empezarTransaccion();

            foreach($tablas as $tabla){
                if(!$this->insertarFilas($tabla[0], $tabla[1])){
                    $this->deshacerTransaccion();
                    return false;
                }
            }

            $this->confirmarTransaccion();

            return true;
        }
    }
?>
