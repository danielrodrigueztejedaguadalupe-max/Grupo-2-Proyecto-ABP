<?php
    require_once __DIR__ . '/./MConexion.php';

    class MInstalacion extends MConexion {

        public $error = '';
        private $tablas = ['partidas', 'requerimientos', 'respuestas', 'estados', 'preguntas', 'barreras', 'categorias', 'etapas', 'usuarios_admin']; // en este orden se pueden borrar: primero las que dependen de otras

        public function existenTablas(){
            $sql = "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?";

            // se mira tabla por tabla porque sin prefijo no hay otra forma de saber cuáles son del juego
            foreach($this->tablas as $tabla){
                if($this->existe($sql, [BBDD, PREFIJO.$tabla])) return true;
            }

            return false;
        }

        // crea todas las tablas; si una falla, borra las que se hayan creado
        public function crearTablas(){
            $this->borrarTablas();

            $p = PREFIJO;

            // las tablas con clave foránea van después de la tabla a la que apuntan
            // las foráneas llevan el prefijo porque su nombre no se puede repetir en la misma base de datos
            $tablas = [
                "CREATE TABLE {$p}usuarios_admin(
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    usuario VARCHAR(40) NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    tipo CHAR(1) NOT NULL CHECK (tipo IN ('a','s')),
                    CONSTRAINT pk_id_usuarios_admin PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}etapas(
                    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    posicion TINYINT UNSIGNED NOT NULL,
                    texto_es VARCHAR(150) NOT NULL,
                    texto_en VARCHAR(150) NULL,
                    CONSTRAINT pk_id_etapas PRIMARY KEY (id),
                    CONSTRAINT uq_posicion_etapas UNIQUE (posicion)
                )",

                "CREATE TABLE {$p}categorias(
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(30) NOT NULL,
                    CONSTRAINT pk_id_categoria PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}preguntas (
                    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    idEtapa SMALLINT UNSIGNED NULL,
                    posicion TINYINT UNSIGNED NULL,
                    texto_es VARCHAR(255) NOT NULL,
                    texto_en VARCHAR(255) NULL,
                    CONSTRAINT pk_id_preguntas PRIMARY KEY (id),
                    CONSTRAINT {$p}fk_id_etapa FOREIGN KEY (idEtapa) REFERENCES {$p}etapas(id)
                    ON DELETE SET NULL ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}estados (
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(30) NOT NULL,
                    idCategoria TINYINT UNSIGNED NOT NULL,
                    CONSTRAINT pk_id_estados PRIMARY KEY (id),
                    CONSTRAINT {$p}fk_id_categoria FOREIGN KEY (idCategoria) REFERENCES {$p}categorias (id)
                    ON DELETE RESTRICT ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}barreras (
                    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    codigo VARCHAR(30) NOT NULL,
                    CONSTRAINT pk_id_barrera PRIMARY KEY (id)
                )",

                "CREATE TABLE {$p}respuestas (
                    idPregunta SMALLINT UNSIGNED NOT NULL,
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
                    idPregunta SMALLINT UNSIGNED NOT NULL,
                    numRespuesta TINYINT UNSIGNED NOT NULL,
                    idEstado TINYINT UNSIGNED NOT NULL,
                    CONSTRAINT pk_requerimientos PRIMARY KEY (idPregunta, numRespuesta, idEstado),
                    CONSTRAINT {$p}fk_respuestas FOREIGN KEY (idPregunta, numRespuesta) REFERENCES {$p}respuestas(idPregunta, numRespuesta)
                    ON DELETE CASCADE ON UPDATE CASCADE,
                    CONSTRAINT {$p}fk_estados FOREIGN KEY (idEstado) REFERENCES {$p}estados(id)
                    ON DELETE CASCADE ON UPDATE CASCADE
                )",

                "CREATE TABLE {$p}partidas(
                    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    nombre VARCHAR(30) NOT NULL,
                    preguntasB TINYINT UNSIGNED NOT NULL,
                    respuestasB TINYINT UNSIGNED NOT NULL,
                    vida_es VARCHAR(255) NOT NULL,
                    vida_en VARCHAR(255) NULL,
                    camino_es TEXT NOT NULL,
                    camino_en TEXT NULL,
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

            foreach($this->tablas as $tabla){
                $this->ejecutar("DROP TABLE IF EXISTS {$p}{$tabla}");
            }
        }

        public function existeAdmin($admin){
            $p = PREFIJO;

            $sql = "SELECT id FROM {$p}usuarios_admin WHERE usuario = ?";

            return $this->existe($sql, [$admin]);
        }

        public function insertarAdmin($admin, $password){
            $p = PREFIJO;

            $sql = "INSERT INTO {$p}usuarios_admin (usuario, password, tipo) VALUES (?, ?, ?)";
            $res = $this->ejecutar($sql, [$admin, password_hash($password, PASSWORD_BCRYPT), 's']); // siempre superadmin: es el único que puede crear más usuarios

            $this->error = $res['error'];
            return $res['ok'];
        }
    }
?>