<?php
    require_once __DIR__ . '/MConexion.php';

    class MGestionContenido extends MConexion {

        private function consultarLista($sql){ // ejecuta un select y devuelve sus filas; null si falla para no confundir un fallo con "no hay avisos"
            $res = $this->ejecutar($sql); // $res trae ok, error y el resultado de la consulta
            if(!$res['ok']) return null; // si la consulta falla devuelve null
            return $res['resultado']->fetchAll(PDO::FETCH_ASSOC); // todas las filas, cada una como array con el nombre de cada columna
        }

        public function listarAvisos(){ // devuelve, para cada aviso de inicio.html, la lista de elementos que lo causan; null si alguna consulta falla
            // solo se miran las preguntas que están en una etapa (el inner join con etapas las filtra): las del backlog son borradores y no salen en el juego
            // un texto vacío puede ser NULL o '' (o solo espacios), por eso se usa TRIM(COALESCE(..., ''))
            $avisos = []; // aquí se guarda la lista de cada aviso, con la misma clave que usa VInicio.js

            // 1. etapas sin el inglés
            $avisos['etapasSinTraducir'] = $this->consultarLista("SELECT etapas.posicion AS posicionEtapa, etapas.texto_es AS textoEtapa
                FROM ".PREFIJO."etapas AS etapas
                WHERE TRIM(COALESCE(etapas.texto_en, '')) = ''
                ORDER BY etapas.posicion
            ");

            // 2. preguntas sin el inglés
            $avisos['preguntasSinTraducir'] = $this->consultarLista("SELECT etapas.posicion AS posicionEtapa, preguntas.posicion AS posicionPregunta, preguntas.texto_es AS textoPregunta
                FROM ".PREFIJO."preguntas AS preguntas
                INNER JOIN ".PREFIJO."etapas AS etapas ON preguntas.idEtapa = etapas.id
                WHERE TRIM(COALESCE(preguntas.texto_en, '')) = ''
                ORDER BY etapas.posicion, preguntas.posicion, preguntas.id
            ");

            // 3. respuestas con español pero sin inglés (si no tienen español, no es traducir sino definir: va en el caso 5)
            $avisos['respuestasSinTraducir'] = $this->consultarLista("SELECT etapas.posicion AS posicionEtapa, preguntas.posicion AS posicionPregunta, preguntas.texto_es AS textoPregunta,
                    respuestas.numRespuesta AS numRespuesta, respuestas.texto_es AS textoRespuesta
                FROM ".PREFIJO."respuestas AS respuestas
                INNER JOIN ".PREFIJO."preguntas AS preguntas ON respuestas.idPregunta = preguntas.id
                INNER JOIN ".PREFIJO."etapas AS etapas ON preguntas.idEtapa = etapas.id
                WHERE TRIM(COALESCE(respuestas.texto_es, '')) <> ''
                AND TRIM(COALESCE(respuestas.texto_en, '')) = ''
                ORDER BY etapas.posicion, preguntas.posicion, preguntas.id, respuestas.numRespuesta
            ");

            // 4. etapas que no tienen ninguna pregunta
            $avisos['etapasSinPreguntas'] = $this->consultarLista("SELECT etapas.posicion AS posicionEtapa, etapas.texto_es AS textoEtapa
                FROM ".PREFIJO."etapas AS etapas
                WHERE NOT EXISTS (
                    SELECT 1 FROM ".PREFIJO."preguntas AS preguntas
                    WHERE preguntas.idEtapa = etapas.id
                )
                ORDER BY etapas.posicion
            ");

            // 5. preguntas sin respuestas, o con alguna respuesta sin el texto en español (contenido por definir)
            $avisos['preguntasSinRespuestasCompletas'] = $this->consultarLista("SELECT preguntas.id AS id, etapas.posicion AS posicionEtapa, preguntas.posicion AS posicionPregunta, preguntas.texto_es AS textoPregunta,
                    (SELECT COUNT(*) FROM ".PREFIJO."respuestas AS respuestas WHERE respuestas.idPregunta = preguntas.id) AS totalRespuestas
                FROM ".PREFIJO."preguntas AS preguntas
                INNER JOIN ".PREFIJO."etapas AS etapas ON preguntas.idEtapa = etapas.id
                WHERE (
                    NOT EXISTS (
                        SELECT 1 FROM ".PREFIJO."respuestas AS respuestas
                        WHERE respuestas.idPregunta = preguntas.id
                    )
                    OR EXISTS (
                        SELECT 1 FROM ".PREFIJO."respuestas AS respuestas
                        WHERE respuestas.idPregunta = preguntas.id
                        AND TRIM(COALESCE(respuestas.texto_es, '')) = ''
                    )
                )
                ORDER BY etapas.posicion, preguntas.posicion, preguntas.id
            ");

            // 6. preguntas sin ninguna respuesta con total inclusión: respuesta con texto, sin barrera y sin ningún requerimiento (sirve para cualquier jugador)
            $avisos['preguntasSinInclusionTotal'] = $this->consultarLista("SELECT etapas.posicion AS posicionEtapa, preguntas.posicion AS posicionPregunta, preguntas.texto_es AS textoPregunta
                FROM ".PREFIJO."preguntas AS preguntas
                INNER JOIN ".PREFIJO."etapas AS etapas ON preguntas.idEtapa = etapas.id
                WHERE NOT EXISTS (
                    SELECT 1 FROM ".PREFIJO."respuestas AS respuestas
                    WHERE respuestas.idPregunta = preguntas.id
                    AND TRIM(COALESCE(respuestas.texto_es, '')) <> ''
                    AND respuestas.idBarrera IS NULL
                    AND NOT EXISTS (
                        SELECT 1 FROM ".PREFIJO."requerimientos AS requerimientos
                        WHERE requerimientos.idPregunta = respuestas.idPregunta
                        AND requerimientos.numRespuesta = respuestas.numRespuesta
                    )
                )
                ORDER BY etapas.posicion, preguntas.posicion, preguntas.id
            ");

            $respuestasVacias = $this->consultarLista("SELECT respuestas.idPregunta AS idPregunta, respuestas.numRespuesta AS numRespuesta
                FROM ".PREFIJO."respuestas AS respuestas
                WHERE TRIM(COALESCE(respuestas.texto_es, '')) = ''
                ORDER BY respuestas.idPregunta, respuestas.numRespuesta
            "); // las respuestas sin texto en español, para decir cuáles son en el aviso 5

            if($respuestasVacias === null) return null; // si falla, no se puede dar la lista completa
            foreach($avisos as $lista) // $lista es la lista de cada aviso
                if($lista === null) return null; // si alguna consulta ha fallado, se devuelve null

            foreach($avisos['preguntasSinRespuestasCompletas'] as $indice => $pregunta){ // $pregunta es cada fila del aviso 5
                $avisos['preguntasSinRespuestasCompletas'][$indice]['respuestasSinTexto'] = []; // lista de números de respuesta sin texto, empieza vacía
                foreach($respuestasVacias as $vacia) // $vacia es cada respuesta sin texto de toda la BD
                    if((int)$vacia['idPregunta'] === (int)$pregunta['id']) // si pertenece a esta pregunta (la BD devuelve los números como texto, por eso el (int))
                        $avisos['preguntasSinRespuestasCompletas'][$indice]['respuestasSinTexto'][] = (int)$vacia['numRespuesta']; // la añade a la lista de la pregunta
                unset($avisos['preguntasSinRespuestasCompletas'][$indice]['id']); // el id solo servía para emparejar, no hace falta enviarlo
            }

            return $avisos;
        }

    }
?>
