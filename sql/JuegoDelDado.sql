/*SET NAMES utf8mb4;*/
/*DROP DATABASE IF EXISTS JuegoDelDado;*/ /*Usar master posiblemente*/
/*CREATE DATABASE JuegoDelDado CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;*/

/*Si ya existe la BBDD copiar desde aquí:*/

USE JuegoDelDado;

CREATE TABLE usuarios_admin(
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(40) NOT NULL,
    password VARCHAR(255) NOT NULL,
    tipo CHAR(1) NOT NULL CHECK (tipo IN ('a','s')),
    CONSTRAINT pk_id_usuarios_admin PRIMARY KEY (id)
);

CREATE TABLE etapas(
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    posicion TINYINT UNSIGNED NOT NULL,
    texto_es VARCHAR(150) NOT NULL,
    texto_en VARCHAR(150) NULL,
    CONSTRAINT pk_id_etapas PRIMARY KEY (id),
    CONSTRAINT uq_posicion_etapas UNIQUE (posicion)
);

CREATE TABLE categorias(
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(30) NOT NULL,
    CONSTRAINT pk_id_categoria PRIMARY KEY (id)
);

CREATE TABLE preguntas (
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    idEtapa SMALLINT UNSIGNED NULL,
    posicion TINYINT UNSIGNED NULL,
    texto_es VARCHAR(255) NOT NULL,
    texto_en VARCHAR(255) NULL,
    CONSTRAINT pk_id_preguntas PRIMARY KEY (id),
    CONSTRAINT fk_id_etapa FOREIGN KEY (idEtapa) REFERENCES etapas(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE estados (
    id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(30) NOT NULL,
    idCategoria TINYINT UNSIGNED NOT NULL,
    CONSTRAINT pk_id_estados PRIMARY KEY (id),
    CONSTRAINT fk_id_categoria FOREIGN KEY (idCategoria) REFERENCES categorias (id)
    ON UPDATE CASCADE /*Por defecto on delete restrict*/
);

CREATE TABLE barreras (
	id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(30) NOT NULL,
    CONSTRAINT pk_id_barrera PRIMARY KEY (id)
);

CREATE TABLE respuestas (
    idPregunta SMALLINT UNSIGNED NOT NULL,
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
    idPregunta SMALLINT UNSIGNED NOT NULL,
    numRespuesta TINYINT UNSIGNED NOT NULL,
    idEstado TINYINT UNSIGNED NOT NULL,
    CONSTRAINT pk_requerimientos PRIMARY KEY (idPregunta, numRespuesta, idEstado),
    CONSTRAINT fk_respuestas FOREIGN KEY (idPregunta, numRespuesta) REFERENCES respuestas(idPregunta, numRespuesta)
    ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_estados FOREIGN KEY (idEstado) REFERENCES estados(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE partidas(
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(30) NOT NULL,
    preguntasB TINYINT UNSIGNED NOT NULL,
    respuestasB TINYINT UNSIGNED NOT NULL,
    vida_es VARCHAR(255) NOT NULL,
    vida_en VARCHAR(255) NULL,
    camino_es TEXT NOT NULL, /* TEXT porque VARCHAR(16000) con utf8mb4 desborda el límite de fila de 65.535 bytes; TEXT solo usa ~9-12 bytes de puntero y guarda el contenido aparte. */
    camino_en TEXT NULL,
    CONSTRAINT pk_id_partida PRIMARY KEY(id)
);

