SET NAMES utf8mb4;
DROP DATABASE IF EXISTS JuegoDelDado; /*Usar master posiblemente*/
CREATE DATABASE JuegoDelDado CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE JuegoDelDado;

CREATE TABLE usuario_admin(
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(40) NOT NULL,
    password VARCHAR(255) NOT NULL,
    tipo CHAR(1) NOT NULL CHECK (tipo IN ('a','s')),
    CONSTRAINT pk_id_usuarios_admin PRIMARY KEY (id)
);

CREATE TABLE etapas(
	id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    texto_es VARCHAR(150) NOT NULL,
    texto_en VARCHAR(150) NULL,
    CONSTRAINT pk_id_etapas PRIMARY KEY (id)
);

CREATE TABLE categorias(
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(20) NOT NULL,
    CONSTRAINT pk_id_categoria PRIMARY KEY (id)
);

CREATE TABLE preguntas (
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    idEtapa TINYINT UNSIGNED NULL,
    posicion TINYINT UNSIGNED NULL,
    texto_es VARCHAR(255) NOT NULL,
    texto_en VARCHAR(255) NULL,
    CONSTRAINT pk_id_preguntas PRIMARY KEY (id),
    CONSTRAINT fk_id_etapa FOREIGN KEY (idEtapa) REFERENCES etapas(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE estados (
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(20) NOT NULL,
    idCategoria TINYINT UNSIGNED NOT NULL,
    CONSTRAINT pk_id_estados PRIMARY KEY (id),
    CONSTRAINT fk_id_categoria FOREIGN KEY (idCategoria) REFERENCES categorias (id)
    ON UPDATE CASCADE /*Por defecto on delete restrict*/
);

CREATE TABLE barreras (
	id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(20) NOT NULL,
    CONSTRAINT pk_id_barrera PRIMARY KEY (id)
);

CREATE TABLE respuestas (
    idPregunta TINYINT UNSIGNED NOT NULL,
    numRespuesta TINYINT UNSIGNED NOT NULL,
    texto_es VARCHAR(255) NULL DEFAULT NULL,
    texto_en VARCHAR(255) NULL DEFAULT NULL,
    idBarrera TINYINT UNSIGNED NULL DEFAULT NULL,
    CONSTRAINT pk_respuestas PRIMARY KEY (idPregunta, numRespuesta),
    CONSTRAINT fk_preguntas FOREIGN KEY (idPregunta) REFERENCES preguntas(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_barreras FOREIGN KEY (idBarrera) REFERENCES barreras(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE requerimientos (
    idPregunta TINYINT UNSIGNED NOT NULL,
    numRespuesta TINYINT UNSIGNED NOT NULL,
    idEstado TINYINT UNSIGNED NOT NULL,
    CONSTRAINT pk_requerimientos PRIMARY KEY (idPregunta, numRespuesta, idEstado),
    CONSTRAINT fk_respuestas FOREIGN KEY (idPregunta, numRespuesta) REFERENCES respuestas(idPregunta, numRespuesta)
    ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_estados FOREIGN KEY (idEstado) REFERENCES estados(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE partida(
	id SMALLINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(30) NOT NULL,
    preguntaB TINYINT UNSIGNED NOT NULL,
    respuestaB TINYINT UNSIGNED NOT NULL,
    vida_es VARCHAR(255) NOT NULL,
    vida_en VARCHAR(255) NULL,
    camino_es VARCHAR(65535) NOT NULL,
    camino_en VARCHAR(65535) NULL,
    CONSTRAINT pk_id_partida PRIMARY KEY(id)
);
